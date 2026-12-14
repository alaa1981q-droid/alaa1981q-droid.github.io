import urllib.request,re,html
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36','Accept-Language':'en,ar'}
def get(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25);return r.status,r.read().decode('utf-8','replace')
    except Exception as e: return str(e)[:80],''
st,b=get('https://news.google.com/rss/search?q=%22USD/IQD%22+Baghdad+Erbil&hl=en-US&gl=US&ceid=US:en');print('== gnews',st,len(b))
items=re.findall(r'<item>(.*?)</item>',b,re.S)[:6]
for it in items:
    print('  ',re.search(r'<title>(.*?)</title>',it).group(1)[:90],'|',re.search(r'<pubDate>(.*?)</pubDate>',it).group(1),'|',re.search(r'<link>(.*?)</link>',it).group(1)[:80])
for u in ['https://shafaq.com/sitemap.xml','https://shafaq.com/en','https://shafaq.com/en/Economy/USD-IQD-exchange-rates-climb-in-Baghdad-Erbil-1']:
    st,b=get(u);print('==',u,st,len(b))
    for m in re.findall(r'[^<>]{0,90}1\d\d,\d{3}[^<>]{0,90}',b)[:5]:print('  num',m.strip())
    for m in re.findall(r'(https?://shafaq\.com/en/Economy/[^"<\s]*(?:USD|Dollar|dollar)[^"<\s]*)',b)[:6]:print('  link',m)
    for m in re.findall(r'href="(/en/Economy/[^"]*)"',b)[:6]:print('  rel',m)
