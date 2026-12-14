import urllib.request,re,sys
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36','Accept-Language':'en,ar'}
def get(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25);b=r.read().decode('utf-8','replace');return r.status,b
    except Exception as e: return str(e)[:80],''
for u in ['https://shafaq.com/en/Economy','https://shafaq.com/en/rss','https://shafaq.com/rss/en','https://shafaq.com/en/feed','https://shafaq.com/ar/%D8%A7%D9%82%D8%AA%D8%B5%D9%80%D8%A7%D8%AF',
 'https://www.bonbast.com/','https://alanchand.com/en/currencies-price/usd','https://www.tgju.org/profile/price_dollar_rl','https://api.tgju.org/v1/market/indicator/summary-table-data/price_dollar_rl']:
    st,b=get(u);print('==',u,st,len(b))
    for m in re.findall(r'href="([^"]*(?:USD-IQD|Dollar|dollar|IQD)[^"]*)"',b)[:8]:print('  link',m)
    for m in re.findall(r'.{60}\d{2,3},\d{3}.{60}',b)[:6]:print('  num',re.sub(r'\s+',' ',m))
