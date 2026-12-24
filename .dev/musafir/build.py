"""«أنا مسافر»: يبني musafir/dunya.js من dunya.txt (المدن والأماكن) و tawari.txt (أرقام الطوارئ).
المصادر: geonamescache (الإحداثيات والتوقيت)، airportsdata (فحص المطار)، world-countries (العملة واللغة والمفتاح)،
babel/CLDR (الأسماء العربية)، @fawazahmed0/currency-api (سعر احتياطي بلا إنترنت).
تشغيل: python3 build.py <مجلد مكتبات بايثون> <مجلد node_modules>"""
import sys,json,os,math,unicodedata
sys.path.insert(0,sys.argv[1]);NM=sys.argv[2]
import geonamescache,airportsdata,pytz
from babel import Locale
H=os.path.dirname(os.path.abspath(__file__));AR=Locale('ar')
WC={c['cca2'].lower():c for c in json.load(open(NM+'/world-countries/countries.json'))}
RT=json.load(open(NM+'/@fawazahmed0/currency-api/v1/currencies/usd.json'))['usd']
A=airportsdata.load('IATA')
nz=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum())
ix={}
for c in geonamescache.GeonamesCache(min_city_population=500).get_cities().values():
    for n in [c['name']]+c['alternatenames']:ix.setdefault((c['countrycode'].lower(),nz(n)),[]).append(c)
def hav(a,b,c,d):
    r=math.pi/180;x=math.sin((c-a)*r/2)**2+math.cos(a*r)*math.cos(c*r)*math.sin((d-b)*r/2)**2;return 12742*math.asin(math.sqrt(x))
MAN={('ps','Jerusalem'):(31.78,35.23,'Asia/Hebron'),('ye','Sayyun'):(15.94,48.79,'Asia/Aden')}
OLD='ir tr sy lb jo eg ae sa qa om kw ge az my th ru gb de in iq'.split()
NAME=dict(cd='الكونغو الديمقراطية',cg='الكونغو (برازافيل)',cf='أفريقيا الوسطى',us='أمريكا',kr='كوريا الجنوبية',kp='كوريا الشمالية',cn='الصين',hk='هونغ كونغ',mo='ماكاو',ps='فلسطين',mm='ميانمار',cz='التشيك',ba='البوسنة والهرسك',mk='مقدونيا الشمالية',tl='تيمور الشرقية',cv='الرأس الأخضر',sz='إسواتيني',fm='ميكرونيزيا',lk='سريلانكا',td='تشاد',va='الفاتيكان',nl='هولندا',ci='ساحل العاج',za='جنوب أفريقيا',ae='الإمارات',gb='بريطانيا')
CUR=dict(fm='USD',ps='ILS',bg='EUR',zw='USD',pa='USD',sv='USD',tl='USD',ec='USD',hr='EUR',bt='BTN',ls='LSL',na='NAD',cu='CUP',ki='AUD',tv='AUD',nr='AUD',sl='SLE',mr='MRU',st='STN',ve='VES',ht='HTG',ch='CHF',by='BYN',uy='UYU',cl='CLP',bo='BOB',ba='BAM',tj='TJS')
CN=dict(ILS='شيكل',USD='دولار',EUR='يورو',CHF='فرنك سويسري',CNY='يوان صيني',JPY='ين ياباني',KRW='وون كوري',AUD='دولار أسترالي',CAD='دولار كندي',BAM='مارك بوسني',XOF='فرنك غرب أفريقي',XAF='فرنك وسط أفريقي',XCD='دولار شرق الكاريبي',SLE='ليون سيراليوني',VES='بوليفار فنزويلي',UZS='سوم أوزبكي',TMT='منات تركماني',KPW='وون كوري شمالي',CZK='كرونة تشيكية')
LNG=dict(ch='de',be='fr',lu='fr',af='fa',pk='ur',sg='en',ph='tl',hk='zh-TW',mo='zh-TW',tw='zh-TW',cn='zh-CN',kz='ru',kg='ru',by='ru',ie='en',mt='mt',ca='en',fi='fi',cy='el',ba='bs',me='sr',rs='sr',xk='sq',no='no',za='en',zw='en',zm='en',mw='en',ke='sw',tz='sw',ug='en',rw='rw',bi='fr',mg='mg',sc='fr',mu='fr',na='en',bw='en',ls='en',sz='en',ng='en',gh='en',sl='en',lr='en',gm='en',cm='fr',td='fr',cf='fr',ga='fr',cg='fr',cd='fr',gq='es',ne='fr',bf='fr',ml='fr',sn='fr',ci='fr',tg='fr',bj='fr',gn='fr',gw='pt',cv='pt',ao='pt',mz='pt',st='pt',er='ar',ss='en',so='so',et='am',dj='fr',km='fr',us='en',ht='ht',bo='es',pe='es',py='es',nz='en',fj='en',pg='en',sb='en',vu='en',ws='en',to='en',ki='en',tv='en',nr='en',pw='en',fm='en',mh='en',bz='en',jm='en',bs='en',bb='en',tt='en',gd='en',lc='en',vc='en',dm='en',ag='en',kn='en',gy='en',sr='nl',au='en',tl='pt',lk='si',mv='dv',bt='en',bn='ms',vn='vi',la='lo',kh='km',mm='my',mn='mn',jp='ja',kr='ko',kp='ko',am='hy',np='ne',bd='bn',id='id',uz='uz',tm='tk',tj='tg',md='ro',ua='uk',al='sq',mk='mk',si='sl',hr='hr',gr='el',sk='sk',cz='cs',pl='pl',hu='hu',ro='ro',bg='bg',ee='et',lv='lv',lt='lt',se='sv',dk='da',**{'is':'is'},it='it',sm='it',va='it',fr='fr',mc='fr',es='es',ad='ca',pt='pt',br='pt',nl='nl',at='de',li='de')
ARB=set('ps bh ye ma dz tn ly sd mr er'.split())
RU=set('kz uz tm kg tj am by md'.split())
LN=dict(tl='الفلبينية',ht='الكريولية الهايتية',dv='المالديفية',**{'zh-CN':'الصينية','zh-TW':'الصينية'},my='البورمية',sr='الصربية',ky='القيرغيزية')
WAR=set('ye sd so ly af mm ua ml bf ne cf cd ss ht ps kp'.split())
PAR=set('ye ly sd mm ve cu bo ar ng et ss bi mw zw tm kp lr sr ht ao'.split())
ISL=set('id ph jp nz mv fj pg sb vu ws to ki tv nr pw fm mh bs cv km sc gr ec tz my gq bz hn my bh st ag vc tt'.split())
TIER={1:[25,55,130],2:[35,75,170],3:[50,100,220],4:[70,140,300],5:[100,190,400],6:[140,260,520]}
def rg(id):
    if id in 'iq ps jo lb sy sa ae qa bh kw om ye eg sd ly tn dz ma mr so dj km'.split():return 'a'
    r=WC[id]['region'];return {'Asia':'s','Europe':'e','Africa':'f','Americas':'m','Oceania':'o'}[r]
def rnd(x):return float('%.5g'%x)
out=[];bad=[];cur=None
for l in open(H+'/dunya.txt'):
    l=l.strip()
    if not l:continue
    if l[0]=='@':
        id,t=l[1:].split('|');w=WC[id];cu=CUR.get(id) or list(w['currencies'])[0];r=RT.get(cu.lower())
        if not r:bad.append((id,cu,'لا سعر'))
        n=NAME.get(id) or AR.territories[id.upper()];cn=CN.get(cu) or AR.currencies.get(cu) or bad.append((cu,'اسم'))
        lg=LNG.get(id,'ar' if id in ARB else 'es')
        if not lg:bad.append((id,'لغة'))
        ln='العربية' if id in ARB else LN.get(lg) or AR.languages.get(lg) or bad.append((lg,'اسم لغة'))
        idd=w['idd'];tel=idd['root'].lstrip('+')+(idd['suffixes'][0] if len(idd['suffixes'])==1 else '')
        tip='اللغة: '+str(ln)+'. العملة: '+str(cn)+'. مفتاح الاتصال الدولي: 00'+tel+'. تأكد من شروط التأشيرة قبل السفر.'
        if id in PAR:tip+=' سعر الصرّافين هنا قد يختلف كثيرًا عن السعر الرسمي، فاسأل قبل أن تصرف.'
        cur=dict(id=id,n=n,f=''.join(chr(127397+ord(x)) for x in id.upper()),en=w['name']['common'],rg=rg(id),cur=cu,cn=cn,rate=rnd(r or 1),c=TIER[int(t)],tip=tip,cities=[])
        if id in PAR:cur['pm']=1
        if id in WAR:cur['war']=1
        if id in ISL:cur['isl']=1
        if id not in ARB:cur['tl']=lg;cur['ln']=ln;cur['lg']='fa' if id=='af' else 'ru' if id in RU else 'en'
        out.append(cur)
    elif l[0]=='#':
        n,e,a=l[1:].split('|');k=(cur['id'],e)
        if k in MAN:la,lo,z=MAN[k]
        else:
            r=ix.get((k[0],nz(e)))
            if not r:bad.append((k,'مدينة'));continue
            c=max(r,key=lambda x:(nz(x['name'])==nz(e),x['population']));la,lo,z=c['latitude'],c['longitude'],c['timezone']
        if a and (a not in A or hav(la,lo,A[a]['lat'],A[a]['lon'])>330):bad.append((k,a,'مطار'))
        cur['cities'].append(dict(n=n,en=e,ll=[round(la,2),round(lo,2)],tz=z,ia=a,p=[]))
    else:cur['cities'][-1]['p'].append(l.split('|'))
ids=[c['id'] for c in out]+OLD
SOS={}
for l in open(H+'/tawari.txt'):
    a=l.split()
    if len(a)>1:SOS[a[0]]=a[1:]
Z={}
for cc,zs in pytz.country_timezones.items():
    p={'PR':'us','GU':'us','VI':'us','MP':'us','AS':'us','RE':'fr','GP':'fr','MQ':'fr','GF':'fr','YT':'fr','PM':'fr','IM':'gb','JE':'gb','GG':'gb','GI':'gb','AX':'fi','SJ':'no','GL':'dk','FO':'dk'}.get(cc,cc.lower())
    if p in ids:Z.setdefault(p,[]).extend(zs)
for p,zs in dict([('in',['Asia/Calcutta']),('np',['Asia/Katmandu']),('mm',['Asia/Rangoon']),('vn',['Asia/Saigon']),('ua',['Europe/Kiev']),('ar',['America/Buenos_Aires','America/Cordoba','America/Mendoza','America/Catamarca','America/Jujuy']),('us',['America/Indianapolis','America/Louisville','US/Eastern','US/Central','US/Pacific','US/Mountain']),('bd',['Asia/Dacca']),('bt',['Asia/Thimbu']),('tm',['Asia/Ashkhabad']),('mo',['Asia/Macao']),('id',['Asia/Ujung_Pandang']),('mn',['Asia/Ulan_Bator']),('er',['Africa/Asmera']),('fm',['Pacific/Truk','Pacific/Ponape'])]).items():Z[p]=Z.get(p,[])+zs
ex={i:dict(en=WC[i]['name']['common'],rg=rg(i)) for i in OLD}
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
js='/* أنا مسافر v37 — كل دول العالم. ملف مولَّد: لا تعدّله بيدك، عدّل .dev/musafir/dunya.txt ثم شغّل .dev/musafir/build.py */\nwindow.DN={L:[\n'+',\n'.join(J(c) for c in out)+'\n],\nX:'+J(ex)+',\nS:'+J(SOS)+',\nZ:'+J({k:' '.join(v) for k,v in Z.items()})+'};\n'
js+='''(function(){
var C=window.COUNTRIES,xx=C.pop(),D=window.DN,SV=[['🚓','الشرطة'],['🚑','الإسعاف'],['🚒','الإطفاء']];
C.forEach(function(c){var x=D.X[c.id];if(x){c.en=x.en;c.rg=x.rg}c.old=1});
D.L.forEach(function(c){c.cities.forEach(function(t){var q=t.en+' '+c.en;t.h=[['فنادق فاخرة في '+t.n,3,'5 star hotels '+q],['فنادق متوسطة في '+t.n,2,'hotels '+q],['فنادق اقتصادية في '+t.n,1,'budget hotels '+q]]});
 var s=D.S[c.id];if(s)ZSOS[c.id]=s.length===1?[['☎️','الطوارئ',s[0]]]:s.map(function(n,i){return SV[i].concat(n)}).filter(function(x){return x[2]!=='-'});
 if(c.lg)ZLG[c.id]=c.lg;ZTZ[c.id]=c.cities[0].tz;
 if(!MSFD[c.id])MSFD[c.id]=c.cities.map(function(t){return [t.n,t.en,t.ll[0],t.ll[1]]});
 C.push(c)});
var O=C.splice(0),N=O.filter(function(c){return !c.old}).sort(function(a,b){return a.n.localeCompare(b.n,'ar')});
O.filter(function(c){return c.old}).concat(N).forEach(function(c){C.push(c)});C.push(xx);
var T={};for(var k in D.Z)D.Z[k].split(' ').forEach(function(z){T[z]=k});
window.tzCountry=function(z){return T[z]||''};
})();
'''
open(H+'/../../musafir/dunya.js','w').write(js)
print(len(out),'دولة جديدة +',len(OLD),'| مدن',sum(len(c['cities']) for c in out),'| أماكن',sum(len(t['p']) for c in out for t in c['cities']),'| حجم',len(js.encode()))
print('مشاكل',bad)
un={k for k,c in WC.items() if c.get('unMember')};print('أعضاء الأمم المتحدة الناقصون',un-set(ids));print('مكرر',len(ids)-len(set(ids)))
print('بلا رقم طوارئ مؤكد',[i for i in ids if i not in SOS and i not in OLD])
for c in out:print(c['id'],c['n'],c['cur'],c['cn'],c['rate'],c.get('ln','ع'),sep='،',end=' | ')
print();print(out[0]['tip'])
