#!/usr/bin/env python3
"""يبني hikma/hadith من OpenITI: python3 -I .dev/hikma/hadith.py <مجلد openiti> [كتاب…]
المتن فقط: يُزال ترقيم المدوّنة وأرقام الحواشي، ولا يُغيّر لفظ. كل كتاب: <key>.json فهرس الأبواب، و<key>/<n>.json النص.
الفهرس: [مستوى، عنوان، مجلد، صفحة، ملف، موضع، عدد الفقرات]؛ 1 كتاب، 2 باب، 3 عنوان فرعي بلا نص مستقل، 0 تابع لما قبله.
النص: قائمة نصوص، والرقم بينها رقم الصفحة. البحث: x/<shard>.bin كلمة ← أرقام الفقرات."""
import sys,re,json,glob,os,shutil,array
from multiprocessing import Pool
from collections import Counter
O=sys.argv[1];D='hikma/hadith'
B={ # المفتاح: (الملف، نص بلا علامات ترقيم؟)
'bukhari':('0256Bukhari.Sahih.JK000110',1),'muslim':('0261Muslim.Sahih.Shamela0001727',0),'dawud':('0275AbuDawudSijistani.Sunan.JK000142',1),'tirmidhi':('0279Tirmidhi.Sunan.JK000140',1),'nasai':('0303Nasai.SunanSughra.JK000130',1),'maja':('0273IbnMaja.Sunan.JK000141',1),
'kafi':('0329IbnYacqubKulayni.Kafi.Shia001122Vols',0),'faqih':('0381IbnBabawayhSaduq.ManLaYahduruhuFaqih.Shia001149Vols',0),'tahdhib':('0460ShaykhTusi.TahdhibAhkam.Zaydiyya0000302',0),'istibsar':('0460ShaykhTusi.Istibsar.Shia001157Vols',0),'bihar':('1111Majlisi.BiharAnwar.Shia001432Vols',0)}
TR=str.maketrans({'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ة':'ه','ى':'ي','ؤ':'و','ئ':'ي','ء':None})
def toks(s): # 🛑 نفس tok في hadith.js حرفيًا
    s=re.sub('[\u064B-\u065F\u0670\u0640]','',s).translate(TR)
    return [w[1:] if w[0]=='و' and len(w)>4 else w for w in re.findall('[\u0621-\u064A]{2,}',s)]
def h32(w):
    x=2166136261
    for c in w: x=((x^ord(c))*16777619)&0xffffffff
    return x
one=lambda s:re.sub(r'\s+',' ',s).strip()
PG=re.compile(r'PageV(\d+)P(\d+)')
def title(t):
    t=PG.sub(' ',t);t=re.sub(r'\b(AUTO|CHECK)\b|ms\d+|\\ ?\d+ ?\\|\(\d+\)|@QB@|@QE@|[*|\\]',' ',t);t=re.sub(r'[()\[\]"]',' ',t)
    t=re.sub(r'^[\d\s\-–.:/]+','',one(t));t=re.sub(r'\s+([،:.؛])',r'\1',t);return re.sub(r'[\s:،.\-"]+$','',t)
def clean(t):
    t=re.sub(r'<a?[^<>]*">|&[lg]t;|[|#]|\bAUTO\b|\bN\b(?= \()|ms\d+|\\ ?\d+ ?\\|\[\d+\]|\[ص: ?\d+\]|\\',' ',t).replace('@QB@','{').replace('@QE@','}')
    t=re.sub(r'(?<=\S)\s*\(\d{1,3}\)(?!\s*-)(?!\s*\d+ -)','',t) # أرقام الحواشي، ويبقى ترقيم الحديث في أول الفقرة
    t=re.sub(r'\s\*\s|^\*\s|\s\*$|%~%|~~',' ',t);t=one(t.replace('<','{').replace('>','}'));t=re.sub(r' ([،؛:؟.])(?=\s|$)',r'\1',t);return t.replace('( ','(').replace(' )',')')
SRC={};PUB=set()
def old(k): # كتاب مصدره ليس هنا: كلماته للفهرس من ملفاته المنشورة نفسها، وملفاته لا تُمس
    I=json.load(open(f'{D}/{k}.json',encoding='utf8'));F={};U=[]
    for x in I:
        if x[4]<0: continue
        if x[4] not in F: F[x[4]]=json.load(open(f'{D}/{k}/{x[4]}.json',encoding='utf8'))
        U+=[sorted(set(toks(y))) for y in F[x[4]][x[5]] if isinstance(y,str)]
    return k,len([x for x in I if x[0]==1]),len([x for x in I if x[0]]),len(F),U,0,0,0,'منشور'
def book(k):
    if k in PUB: return old(k)
    if k in SRC: return parse(k,SRC[k],2) # نص مجهّز من ilm.py
    n,bare=B[k];f=[x for x in glob.glob(f'{O}/*/data/*/*/{n}*') if not x.endswith('.yml')];assert len(f)==1,(k,f)
    return parse(k,open(f[0],encoding='utf8').read().split('#META#Header#End#')[1],bare)
def parse(k,s,bare):
    s=s.replace('\ufeff','')
    s=re.sub(r'^#{2,3} ?(\|+)',r'### \1 ',s,flags=re.M);s=re.sub(r'^# NoteV\d+P\d+N\d+ ',r'### || ',s,flags=re.M) # عناوين بلا العلامة المعتادة
    s=re.sub(r'@QUR@[\d.]+@\d+|<a [^>]*>|</a>|NoteV\d+P\d+N\d+',' ',s)
    if k in('dawud','maja'):
        s=re.sub(r'^# (?:\| 1 )?\(? ?(\d+ )?((?:أول )?كتاب [^\n]*(?:\n~~[^\n]*)*)',r'### | \2',s,flags=re.M) if k=='maja' else re.sub(r'^# (?:\| 1 \( )?(\d+ )?((?:أول )?كتاب [^\n]*(?:\n~~[^\n]*)*)',r'### | \2',s,flags=re.M)
        s=re.sub(r'^# \| 1 ',r'### || ',s,flags=re.M)
    s=re.sub(r'\n(?!#|~~|Page|\s*$)',' ',s) # سطر بلا علامة تابع لما قبله
    s=re.sub(r'(PageV\d+P\d+)\s*\n~~',r'\1 ',s)
    L=[] # (نوع، نص)
    for l in s.split('\n'):
        l=l.strip()
        if not l: continue
        if l.startswith('~~') and L: L[-1][1]+=' '+l[2:];continue
        m=re.match(r'### (\|+|\$)\s*(.*)',l)
        if m: L.append([0 if m[1]=='$' else len(m[1]),m[2]]);continue
        if l.startswith('Page') and L and L[-1][0]<1: L[-1][1]+=' '+l;continue
        L.append([0,l.strip('# ')])
    lost=Counter();src=Counter(toks(PG.sub(' ',re.sub(r'ms\d+|@QB@|@QE@|AUTO|CHECK','',s))))
    # أقسام
    lv={'tirmidhi':{3:0},'istibsar':{},'bihar':{1:3,2:3,3:3,4:2}}.get(k,{});S=[];cur=None;num='';vol=1;page=1
    def new(l,t):
        nonlocal cur;cur=[l,t,[]];S.append(cur)
    for l,t in L:
        if l and k=='tirmidhi' and l==3: num=one(PG.sub('',t));t='';l=0
        if l:
            body=''
            m=re.search(r'(?<=[)*\]]) *\*? *(?=(?:الآيات|الايات)\b)',t)
            if m and m.start()>8: body=t[m.end():];t=t[:m.start()]
            m=re.search(r'\s(?=\d{1,3} - |بسم الله الرحمن|أقول: )',t) # أول النص التصق بالعنوان
            if m and m.start()>9: body=t[m.end():]+' '+body;t=t[:m.start()]
            pg=PG.findall(t);T=title(t)
            if k=='bihar' and re.match('(المجلد|الجزء) ال',T): T+=' من تقسيم المؤلف'
            if k=='istibsar' and T.startswith(('باب','أبواب')): l=2
            l=lv.get(l,min(l,2) if k!='bihar' else 2)
            if len(T)>330:
                c=T.find(' ',200);body=T[c:]+' '+body;T=T[:c]+'…' if c>0 else T
            if T or l==1: new(l,T or 'المقدمة')
            if pg: cur[2].append(' '.join('PageV%sP%s'%p for p in pg))
            if body.strip(): cur[2].append(body)
            num='';continue
        if cur is None: new(1,'المقدمة')
        if re.fullmatch(r'\d+ ?-?',PG.sub('',t).strip()): num=one(PG.sub('',t)).strip(' -');cur[2]+=PG.findall(t) and [' '.join('PageV%sP%s'%p for p in PG.findall(t))] or [];continue
        if num and re.sub(PG,'',t).strip(): t=num+' - '+t;num=''
        cur[2].append(t)
    # فقرات مع الصفحات: علامة الصفحة في المدوّنة تأتي في آخرها
    out=[];P=[]
    for l,t,b in S:
        Q=[]
        for x in b:
            y=clean(PG.sub(' ',x));p=[(int(a),int(c)) for a,c in PG.findall(x) if int(c)]
            if y.strip(' .-*'):
                if Q and not re.match(r'\(?\d',y) and Q[-1][0] and bare<2 and (bare or not re.search(r'[.:؟!»"}\])…]$',Q[-1][0])): Q[-1][0]+=' '+y;Q[-1][1]+=p
                else: Q.append([y,p])
            elif Q: Q[-1][1]+=p
            elif p: Q.append(['',p])
        out.append([l,t,Q])
    nxt=None # من الآخر إلى الأول: صفحة الفقرة أول علامة بعد بدايتها
    for l,t,Q in reversed(out):
        for q in reversed(Q):
            if q[1]: nxt=q[1][0]
            q.append(nxt or ((0,0) if k in('isaghuji','sullam','ashura','arbain','taqrib','jawshan') else (1,1)))
    NM={('faqih',1):'أبواب الطهارة',('tahdhib',0):'أبواب الطهارة',('tahdhib',1):'تتمة أبواب الصلاة'};R=[];c=0
    for i,x in enumerate(out): # كتاب بلا عنوان في الأصل: يأخذ عنوان أول باب فيه
        if k=='kafi' and x[0]==1: x[1]=re.sub(' من كتاب الكافي.*','',x[1])
        if x[0]==1 and x[1].startswith('كتاب الطهارة أبواب المياه'): x[1]='الطهارة والصلاة والزكاة والصوم والحج'
        if x[0]==1 and x[1] in('المقدمة','ابواب'):
            if i+1<len(out) and out[i+1][0]==1 and not any(q[0] for q in x[2]): continue
            if (k,c) in NM: x[1]=NM[k,c]
            elif i>1 and x[1]=='المقدمة' and not x[2] and i+1<len(out): x[1]=re.sub('^باب ','',out[i+1][1])
            c+=1
        R.append(x)
    out=R
    if k=='bihar':
        R=[];v0=0;Z=[]
        for l,t,Q in out: # باب يمتد على مجلدين يُقسم عند بداية المجلد
            l=max(l,2);G=[]
            for q in Q:
                if not G or G[-1][-1][2][0]!=q[2][0]: G.append([])
                G[-1].append(q)
            Z+=[[l,t,g] for g in G or [[]]]
        for x in Z:
            v=next((q[2][0] for q in x[2]),None)
            if v and v!=v0: v0=v;R.append([1,f'المجلد {v}',[]])
            if not R: R.append([1,'المجلد 1',[]])
            R.append(x)
        out=R
    I=[];F=[];sz=0;fn=0;d=f'{D}/{k}';shutil.rmtree(d,ignore_errors=True);os.makedirs(d);U=[];last=next((q[2] for x in out for q in x[2]),(1,1));got=Counter()
    def fl():
        nonlocal F,sz,fn
        if F: json.dump(F,open(f'{d}/{fn}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));fn+=1
        F=[];sz=0
    for l,t,Q in out:
        got.update(toks(t));Q=[q for q in Q if q[0]]
        if not Q: I.append([l,t,last[0],last[1],-1,0,0]);continue
        first=True;i=0
        while i<len(Q):
            part=[];z=0
            while i<len(Q) and (not part or z+len(Q[i][0])<26000): part.append(Q[i]);z+=len(Q[i][0]);i+=1
            if F and sz+z>32000: fl()
            a=[];pg=part[0][2][1]
            for y,_,(v,p) in part:
                if p!=pg: a.append(p);pg=p
                a.append(y);W=toks(y);U.append(sorted(set(W)));got.update(W)
            I.append([l if first else 0,t if first else '',part[0][2][0],part[0][2][1],fn,len(F),len(part)]);F.append(a);sz+=z;first=False;last=part[-1][2]
    fl();json.dump(I,open(f'{D}/{k}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    d1=src-got;return k,len([x for x in I if x[0]==1]),len([x for x in I if x[0]]),fn,U,sum(d1.values()),sum((got-src).values()),sum(src.values()),d1.most_common(12)
def run(K,full):
    os.makedirs(D,exist_ok=True)
    if os.name=='nt': R=[book(k) for k in K] # ويندوز لا ينقل SRC وPUB إلى العمليات الأخرى
    else:
        with Pool(4) as p: R=p.map(book,K,chunksize=1)
    base={};N=0;post={}
    for k,a,b,fn,U,l,g,t,mc in R:
        print(k,'كتب',a,'أقسام',b,'ملفات',fn,'فقرات',len(U),'كلمات',t,'مفقود',l,'زائد',g,mc)
        base[k]=N
        for u in U:
            for w in u:
                if w not in post: post[w]=array.array('I')
                post[w].append(N)
            N+=1
    if not full: return
    stop=sorted((w for w in post if len(post[w])>N*.09),key=lambda w:-len(post[w]));print('N',N,'كلمات',len(post),'شائعة',[(w,len(post[w])) for w in stop])
    X=D+'/x';shutil.rmtree(X,ignore_errors=True);os.makedirs(X);sh=[[] for _ in range(1024)]
    for w in post:
        if w not in stop: sh[h32(w)&1023].append(w)
    tot=0
    for i,W in enumerate(sh):
        H={};b=bytearray()
        for w in sorted(W):
            s=len(b);prev=0
            for u in post[w]:
                x=u-prev;prev=u
                while x>127: b.append(x&127|128);x>>=7
                b.append(x)
            H[w]=[s,len(post[w])]
        h=json.dumps(H,ensure_ascii=False,separators=(',',':')).encode();o=len(h).to_bytes(4,'little')+h+b;tot+=len(o);open(f'{X}/{i}.bin','wb').write(o)
    json.dump({'base':base,'n':N,'stop':stop},open(D+'/m.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print('فهرس',tot//1000,'KB')
if __name__=='__main__': K=sys.argv[2:] or list(B);run(K,len(K)==len(B))
