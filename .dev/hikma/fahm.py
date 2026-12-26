#!/usr/bin/env python3
"""البحث الذكي: يبني hikma/fahm.json من fahm.txt (بلا إنترنت وبلا خدمة): python3 -I .dev/hikma/fahm.py [اعرض]
كل موضوع: العنوان، كلمات الناس عنه، كلمة البحث بالموضوع، مواضع الآيات (النص يُقرأ من المصحف نفسه)، وأربع روايات من كتب مختلفة.
🛑 الروايات محددة بعبارة منها في العمود الثالث، والبرنامج يأتي بنصها حرفيًا من ملفات الكتب: روايتان من كل مجموعة كتب. لا تُختار آليًا."""
import json,re,sys,os
TR=str.maketrans({'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ة':'ه','ى':'ي','ؤ':'و','ئ':'ي','ء':None})
def toks(s):
    s=re.sub('[\u064B-\u065F\u0670\u0640]','',s).translate(TR)
    return [w[1:] if w[0]=='و' and len(w)>4 else w for w in re.findall('[\u0621-\u064A]{2,}',s)]
P=('وال','بال','فال','كال','لل','ال','ف','ب','ل','ك')
SF=('','ه','ها','هم','ك','ي','نا','ا','وا','ين','ان','ات','ون','كم','هما','ته','تي','تك','هن')
def hit(t,W): # الكلمة وحدها أو بحرف متصل أو ضمير
    return any(t+x in W for x in SF)
def bag(s):
    W=set()
    for w in toks(s):
        W.add(w)
        for p in P:
            if w.startswith(p) and len(w)-len(p)>2: W.add(w[len(p):])
    return W
A='bukhari muslim dawud tirmidhi nasai maja'.split();B='kafi faqih tahdhib istibsar bihar'.split();D='hikma/hadith/'
T=[]
for l in open('.dev/hikma/fahm.txt',encoding='utf8'):
    if l.strip() and l[0]!='#':
        a=[x.strip() for x in l.split('|')];assert len(a)==5,l;T.append(a)
Q=json.load(open('hikma/quran/q.json'))['s']
G=[[toks(g) for g in t[2].split('/')] for t in T];FS={}
for n,L in enumerate(G):
    for z,g in enumerate(L): FS.setdefault(max(g,key=len),[]).append((n,z,' '+' '.join(g)+' ',g))
C={n:{} for n in range(len(T))} # (عبارة، مجموعة الكتب) ← أقصر نص حرفي
# مراجعة باليد: نصوص خارج الموضوع أو شروح لغوية أو جدل
NO=set('''kafi-227-2 kafi-102-35 bihar-2230-84 bihar-1361-26 kafi-315-2 kafi-207-12 bihar-2187-53 muslim-15-5 bihar-1939-23 bihar-1585-39 bihar-1455-17 maja-23-1 bihar-2712-71 bihar-1619-90 bihar-991-107 bihar-1220-39 bihar-1067-99 bihar-517-15 bihar-562-53 bihar-1384-5 bihar-3129-11 bihar-1952-74 bihar-2573-23 kafi-252-13 faqih-261-4 tahdhib-467-13 bihar-1035-100 bihar-3418-39 bihar-283-31'''.split())
NO2=set('''bihar-2053-32 bihar-2185-20 kafi-2181-0 kafi-207-13 bihar-1957-31 bihar-215-32 bihar-231-11 bihar-3309-14 bihar-2237-76 kafi-1539-5 bihar-1283-35 bihar-1585-40 bihar-3053-3 bihar-1116-12 bihar-1807-1 bihar-1641-51 bihar-1589-78 tahdhib-35-34 tahdhib-300-4'''.split()) # تُحذف بلا بديل
BK=dict(re.findall(r'\["(\w+)", "([^"]+)"',open('hikma/hadith.js',encoding='utf8').read()))
AR=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
def src(k,I,i,pg): # مثل unit() في hadith.js
    a=i
    while a and not I[a][0]: a-=1
    c=i
    while c and I[c][0]!=1: c-=1
    v=I[i][2];return '، '.join(x for x in[BK[k],'' if c==i else I[c][1],I[a][1],(f'ج {v} ' if v else '')+f'ص {pg}' if pg else ''] if x).replace('{','').replace('}','').translate(AR)
BAD=re.compile(r'[{}<>|]|\bmss?\b')
def scan(k):
    I=json.load(open(D+k+'.json'));F={};R=[]
    for i,x in enumerate(I):
        if x[4]<0 or not x[6]: continue
        if x[4] not in F: F={x[4]:json.load(open(f'{D}{k}/{x[4]}.json'))}
        j=-1;pg=x[3]
        for t in F[x[4]][x[5]]:
            if isinstance(t,int): pg=t;continue
            j+=1
            if not 60<=len(t)<=480 or BAD.search(t) or t.rstrip(' ."')[-1:] in ':؟،' or f'{k}-{i}-{j}' in NO: continue
            w=toks(t);s=' '+' '.join(w)+' '
            for f in set(w)&FS.keys():
                for n,z,ph,g in FS[f]:
                    if ph in s: R.append((n,z,k,f'#h-{k}-{i}-{j}',t,src(k,I,i,pg)))
    return R
from multiprocessing import Pool
with Pool() as po: RR=po.map(scan,A+B,1)
for R in RR:
    for n,z,k,h,t,sc in R:
        q=(z,k in B);v=(({'bihar':90,'nasai':20,'maja':20}.get(k,0))+len(t)*(1 if len(t)>110 else 1.6)+(60 if re.search('نحوه|مثله',t[-30:]) else 0),h,t,sc)
        if q not in C[n] or v<C[n][q]: C[n][q]=v
out=[];bad=0
for n,(ti,tr,_,rf,mw) in enumerate(T):
    R=[]
    for g in(False,True):
        for z in range(len(G[n])):
            if (z,g) in C[n] and sum(1 for r in R if r[4]==g)<2 and not any(C[n][z,g][1]==r[1] for r in R): R.append((*C[n][z,g],g))
    R=[r for r in R if r[1][3:] not in NO2]
    if not all(any(r[4]==g for r in R) for g in(False,True)): print('جهة واحدة:',ti)
    V=[]
    for r in rf.split():
        s,a=map(int,r.split(':'));assert a<=len(Q[s-1]['a']),r;V.append([s,a])
    if len(R)<2: bad+=1;print('قليل:',ti,len(R))
    out.append([ti.replace(' !',''),sorted(set(tr.split('/'))),mw,V,[[r[1],re.sub(r'^\d+\s*[-–.]?\s*','',r[2]),r[3]] for r in R]]+([1] if '!' in ti else []))
    if len(sys.argv)>1:
        print('\n##',ti)
        if sys.argv[1]!='h':
            for s,a in V: print(' ',f'{s}:{a}',re.sub('[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]','',Q[s-1]['a'][a-1])[:110])
        if sys.argv[1]!='q':
            for r in R: print('  ',r[1],r[2][-150:].replace('\n',' '))
json.dump(out,open('hikma/fahm.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(out),'موضوعًا',sum(len(x[1]) for x in out),'عبارة',sum(len(x[4]) for x in out),'رواية',os.path.getsize('hikma/fahm.json')//1024,'KB، قليل',bad)
