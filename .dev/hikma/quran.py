#!/usr/bin/env python3
"""يبني hikma/quran من مصادرها: python3 .dev/hikma/quran.py <مجلد quran-script> <مجلد openiti>
القرآن: مصحف تنزيل (Uthmani 1.1) حرفيًا بلا أي تغيير. التفاسير: OpenITI (عن altafsir.com)، يُزال منها ترقيم المدوّنة فقط."""
import sys,re,json,glob,os,shutil,xml.etree.ElementTree as X
Q,O=sys.argv[1:3];D='hikma/quran';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
W=lambda p,o:open(D+'/'+p,'w',encoding='utf8').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
rd=lambda f:[(s.get('name'),[a.get('text') for a in s]) for s in X.parse(Q+'/'+f).getroot()]
u=rd('quran-uthmani-without-pause-sajda-hizb-marks.xml');m=rd('quran-simple-imlaey-without-puase-sajda-hizb-marks-and-tatweel.xml')
assert len(u)==114 and sum(len(a) for _,a in u)==6236 and [len(a) for _,a in u]==[len(a) for _,a in m]
note='Tanzil Quran Text (Uthmani, Version 1.1) Copyright (C) 2007-2024 Tanzil Project, CC BY 3.0. Verbatim copy, changing it is not allowed. tanzil.net'
W('q.json',{'c':note,'s':[{'n':n,'a':a} for n,a in u]})
def norm(s):
    s=re.sub('[\u064B-\u0652\u0653-\u065F\u0670\u0640\u06D6-\u06ED]','',s)
    return re.sub('[أإآٱ]','ا',s).replace('ة','ه').replace('ى','ي')
# نص الإحصاء: بلا تشكيل، والهمزات والتاء المربوطة كما هي حتى يكون العدد دقيقًا
W('i.json',[[re.sub('[\u064B-\u0652\u0653-\u065F\u0670\u0640\u06D6-\u06ED]','',t) for t in a] for _,a in m])
W('s.json',[[norm(t) for t in a] for _,a in m])
T={'tabari':'Tabari.JamicBayan','qurtubi':'Qurtubi.JamicLiAhkamQuran','kathir':'IbnKathir.TafsirQuran','jalalayn':'Suyuti.TafsirJalalayn','qummi':'Qummi.Tafsir','tibyan':'ShaykhTusi.Tibyan','majma':'TafsirMajmacBayan','safi':'TafsirSafi'}
for k,n in T.items():
    f=[x for x in glob.glob(O+'/*/data/*/*/*.Tafsir0*-ara[0-9]') if n+'.Tafsir0' in x];assert len(f)==1,(k,f)
    s=open(f[0],encoding='utf8').read().split('#META#Header#End#')[1];S={}
    for h,b in re.findall(r'^### \|\| *(\[[^\]]+\])[^\n]*\n(.*?)(?=^###|\Z)',s,re.M|re.S):
        a,x,y=map(int,re.fullmatch(r'\[(\d+)\.(\d+)(?:-(\d+))?\]',h).group(1,2,3) if '-' in h else (*re.fullmatch(r'\[(\d+)\.(\d+)\]',h).groups(),0))
        b=re.sub(r'\s*\bms\d+\b','',b.replace('\n~~',' '));p=[t.strip() for t in re.split(r'^# ?',b,flags=re.M) if t.strip()]
        assert not re.search(r'[A-Za-z~#|]{3}',' '.join(p)),(k,h,re.findall(r'\S*[A-Za-z~#|]{3}\S*',' '.join(p))[:3])
        if p:S.setdefault(a,[]).append([x,max(x,y),p])
    os.makedirs(f'{D}/{k}');I={};tot=0
    for a,L in S.items():
        L.sort(key=lambda e:e[0]);c=[];sz=0;n=0;I[a]=[]
        def fl():
            global tot
            W(f'{k}/{a}-{n}.json',c)
        for e in L: # أجزاء صغيرة حتى يفتح التفسير بسرعة على الهاتف
            z=sum(map(len,e[2]))
            if c and sz+z>45000: fl();n+=1;c=[];sz=0
            c.append(e[2]);sz+=z;I[a].append([e[0],e[1],n,len(c)-1])
        fl()
    W(k+'.json',I);print(k,len(S),sum(map(len,S.values())))
