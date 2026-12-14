"""«أنا مسافر»: يجيب سعر الدولار بالسوق في بغداد (بورصة الكفاح، من شفق نيوز) وسعر التومان (السوق الحرّة، alanchand)
ويكتب sarf.json إلى الفرع sarf (لا يكتب في main). يشتغل من GitHub Actions كل ساعتين."""
import urllib.request, urllib.error, re, json, time, html, os, base64, sys

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
      'Accept-Language': 'en,ar'}


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode('utf-8', 'replace')


def n(s):
    return int(s.replace(',', ''))


out = {'t': int(time.time())}

# --- العراق: آخر خبر أسعار الدولار في الصفحة الرئيسية لشفق نيوز (الإنكليزية)
try:
    home = get('https://shafaq.com/en')
    links = []
    for l in re.findall(r'href="(/en/Economy/[^"#?]+)"', home):
        if re.search(r'(?i)(dollar|usd)', l) and re.search(r'(?i)(baghdad|erbil)', l) and l not in links:
            links.append(l)
    for l in links[:4]:
        a = get('https://shafaq.com' + l)
        txt = html.unescape(re.sub(r'<[^>]+>', ' ', a))
        m = re.search(r'Al-Kifah[^.]{0,160}?at\s+([\d,]{6,7})\s+dinars\s+per\s+100', txt)
        if not m:
            continue
        k = n(m.group(1))
        if not 100000 < k < 300000:
            continue
        iq = {'k': k, 'u': 'https://shafaq.com' + l}
        s = re.search(r'Baghdad[^.]{0,220}?sell(?:ing)?[^.]{0,40}?([\d,]{6,7})[^.]{0,90}?buy(?:ing)?[^.]{0,40}?([\d,]{6,7})', txt)
        if s:
            iq['s'], iq['b'] = n(s.group(1)), n(s.group(2))
        d = re.search(r'"datePublished"\s*:\s*"([^"]+)"', a)
        if d:
            iq['d'] = d.group(1)
        out['iq'] = iq
        break
except Exception as e:
    print('iq error', e)

# --- إيران: سعر الدولار بالتومان في السوق الحرّة
try:
    a = get('https://alanchand.com/en/currencies-price/usd')
    m = re.search(r'US Dollar is ([\d,]+) IRR \(([\d,]+) Toman\)', a)
    if m and 30000 < n(m.group(2)) < 5000000:
        out['ir'] = {'t': n(m.group(2)), 'u': 'https://alanchand.com/en/currencies-price/usd'}
except Exception as e:
    print('ir error', e)

# --- باقي العملات (السعر العام مقابل الدولار)
try:
    j = json.loads(get('https://open.er-api.com/v6/latest/USD'))
    W = ['TRY','SYP','LBP','JOD','EGP','AED','SAR','QAR','OMR','KWD','GEL','AZN','MYR','THB','RUB','GBP','EUR','INR','IQD','IRR']
    out['fx'] = {k: j['rates'][k] for k in W if k in j.get('rates', {})}
except Exception as e:
    print('fx error', e)

print(json.dumps(out, ensure_ascii=False))
if 'iq' not in out and 'ir' not in out:
    sys.exit(1)

tok = os.environ.get('GH_TOKEN')
repo = os.environ.get('GITHUB_REPOSITORY')
if tok and repo:
    H = {'Authorization': 'Bearer ' + tok, 'Accept': 'application/vnd.github+json', 'User-Agent': 'sarf'}

    def api(m, p, body=None):
        r = urllib.request.Request('https://api.github.com/repos/' + repo + p, method=m, headers=H,
                                   data=json.dumps(body).encode() if body else None)
        try:
            return json.loads(urllib.request.urlopen(r).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise

    if not api('GET', '/branches/sarf'):
        sha = api('GET', '/git/ref/heads/main')['object']['sha']
        api('POST', '/git/refs', {'ref': 'refs/heads/sarf', 'sha': sha})
    old = api('GET', '/contents/sarf.json?ref=sarf')
    if old:  # نحتفظ بآخر سعر معروف إذا فشل أحد المصدرين هذه المرة
        prev = json.loads(base64.b64decode(old['content']))
        for k in ('iq', 'ir', 'fx'):
            if k not in out and k in prev:
                out[k] = prev[k]
    body = {'message': 'sarf ' + time.strftime('%Y-%m-%d %H:%M'), 'branch': 'sarf',
            'content': base64.b64encode(json.dumps(out, ensure_ascii=False).encode()).decode()}
    if old:
        body['sha'] = old['sha']
    api('PUT', '/contents/sarf.json', body)
    print('written')
