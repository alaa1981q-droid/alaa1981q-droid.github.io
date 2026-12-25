#!/usr/bin/env python3
"""فهرس البحث بالموضوع للقرآن ونهج البلاغة والتفاسير: python3 -I .dev/hikma/mawdu.py  (من جذر المستودع، بعد أي بناء لها)
الوحدة: آية، أو خطبة/رسالة/حكمة، أو تفسير آيات. الحديث له فهرسه في hadith.py. الناتج hikma/bahth: m.json و x/<shard>.bin بنفس صيغة hadith/x."""
import sys,json,os,shutil,array,importlib.util
sys.argv[1:]=['-'];sp=importlib.util.spec_from_file_location('h','.dev/hikma/hadith.py');H=importlib.util.module_from_spec(sp);sp.loader.exec_module(H)
R=lambda p:json.load(open('hikma/'+p,encoding='utf8'))
src=[];post={};n=0
def add(t):
    global n
    for w in set(H.toks(t)): post.setdefault(w,array.array('I')).append(n)
    n+=1
src.append(['quran',n]);[add(t) for s in R('quran/i.json') for t in s]
for k in 'krh': src.append(['nahj-'+k,n]);[add(h+' '+' '.join(p)) for h,p in R(f'nahj/{k}.json')]
for k in 'tabari qurtubi kathir jalalayn qummi tibyan majma safi'.split():
    src.append([k,n]);I=R(f'quran/{k}.json');C={}
    for s in range(1,115):
        for e in I.get(str(s)) or []:
            f=f'quran/{k}/{s}-{e[2]}.json'
            if f not in C: C[f]=R(f)
            add(' '.join(C[f][e[3]]))
D='hikma/bahth';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/x');sh=[[] for _ in range(1024)];tot=0
for w in post: sh[H.h32(w)&1023].append(w)
for i,W in enumerate(sh):
    X={};b=bytearray()
    for w in sorted(W):
        s=len(b);p=0
        for u in post[w]:
            x=u-p;p=u
            while x>127: b.append(x&127|128);x>>=7
            b.append(x)
        X[w]=[s,len(post[w])]
    h=json.dumps(X,ensure_ascii=False,separators=(',',':')).encode();o=len(h).to_bytes(4,'little')+h+b;tot+=len(o);open(f'{D}/x/{i}.bin','wb').write(o)
json.dump({'src':src,'n':n},open(D+'/m.json','w'),separators=(',',':'));print(src,n,len(post),tot//1000,'KB')
