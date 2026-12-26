#!/usr/bin/env python3
"""يبني hikma/lisan (معاني الكلمات) من مختار الصحاح ولسان العرب: python3 -B -I .dev/hikma/maajim.py <مجلد openiti> [--gold ملف]
r/<n>.json: مواد المعجمين {جذر: [المختار، [فقرات اللسان]]}، و w/<n>.json: {كلمة: [جذور مرشحة]}. --gold يقيس الدقة على جذور كلمات القرآن فقط ولا يكتب شيئًا منها."""
import sys,re,glob,json,os,math,shutil
from collections import defaultdict,Counter
O=sys.argv[1];D='hikma/lisan';one=lambda t:re.sub(r'\s+',' ',t).strip()
def load(n):
    f=[x for x in glob.glob(f'{O}/*/data/*/*/{n}*') if not x.endswith('.yml')];assert len(f)==1,f
    s=open(f[0],encoding='utf8').read().split('#META#Header#End#')[1]
    s=re.sub(r'\n~~',' ',s);return re.sub(r'\bms\d+\b|PageV\d+P\d+|«\d+»','',s)
HZ=str.maketrans({'أ':'ء','إ':'ء','ؤ':'ء','ئ':'ء','ى':'ي','ة':'ه'})
nf=lambda w:re.sub('[\u064B-\u065F\u0670\u0640]','',w).replace('آ','ءا').translate(HZ)
# مفتاح الجذر: حروف العلة سواء
key=lambda r:re.sub('[اوي]','W',nf(r))
# --- المواد
ART=defaultdict(lambda:[[],[],set()]) # مفتاح: [المختار، اللسان، أسماء]
s=load('0666IbnAbiBakrZaynDinRazi.MukhtarSihah');s=re.sub(r'\n### \| *\[ص: \d+\]\s*\n#?',' ',s)
P=[]
for x in re.split(r'\n### \| ',s)[1:]: # كلمة في وسط جملة ظهرت كأنها عنوان
    h,_,b=x.partition('\n')
    if P and ' ' not in h.strip() and len(h.strip())>2 and (not re.search(r'[.؟!:»)]$',P[-1].strip()) or not b.lstrip('# ').startswith(':') and re.match(r'# *[^(]{1,9}[.،]',b)): P[-1]=P[-1].rstrip()+' '+h.strip(' :')+' '+b.lstrip('#: ')
    else: P.append(x)
for x in P:
    h,_,b=x.partition('\n');h=one(re.sub(r'[()\[\]:]','',h));r=h.replace(' ','')
    b=[one(y.lstrip('#: ')) for y in b.split('\n')];b=[y for y in b if y]
    if not b or h.startswith(('حرف','خطبة','مختار','باب')) or not 1<len(r)<8: continue
    ART[key(r)][0].append((r,' '.join(b)))
s=load('0711IbnManzurIfriqi.LisanCarab.Shamela0001687')
YX=[];HV={nf(m) for m in re.findall(r'\n### \$ ([\u0621-\u064A]+)',s)}
for x in re.split(r'\n### ',s)[1:]: # مواد سقطت علامة عنوانها: «نحر: النحر: الصدر» في أثناء مادة قبلها بالباب والفصل نفسيهما
    m=re.match(r'\$ ([\u0621-\u064A]+)',x)
    if not m: YX.append(x);continue
    c=m[1];st=0;pre=''
    for y in re.finditer(r'(?:\n# |(?<=[.؟!؛]) )[.؛ ]*([\u0621-\u064A]{3,6}): ',x):
        w=y[1]
        q=nf(' '.join(x[y.end():y.end()+60].split()[:6]))
        if (y[0][0]=='\n' or len(w)==3) and re.search(nf(w)[0]+'[اوي]?'+nf(w)[1:-1].replace('ا','.?').replace('و','.?').replace('ي','.?')+'[اوي]?'+nf(w)[-1:].replace('ا','.?').replace('ي','.?'),q) and nf(w)[0]==nf(c)[0] and nf(w)[-1]==nf(c)[-1] and nf(w) not in HV: YX.append(pre+x[st:y.start()]);st=y.start(1);pre='$ ';HV.add(nf(w))
    YX.append(pre+x[st:])
print('عناوين اللسان',len(YX))
for x in YX:
    m=re.match(r'\$ ([^:\n]{2,14}):? ?(.*)',x,re.S)
    if not m or not re.fullmatch('[\u0621-\u064A]+',m[1].strip()): continue
    r=m[1].strip();b=[one(y.lstrip('# ')) for y in m[2].split('\n')];b=[y for y in b if y]
    q=[] # سطر مقطوع في وسط جملة يتصل بما قبله، والشعر يبقى وحده
    for y in b:
        if q and '...' not in y and '...' not in q[-1] and (not re.search(r'[.:؟!]$',q[-1]) or re.match(r'[؛،.»]',y)): q[-1]+=' '+y
        elif q and re.match(r'[؛،.»]',y): q[-1]+=y
        else: q.append(y)
    if q: ART[key(r)][1].append((r,q))
print('نحر' in ART and len(ART['نحر'][1]));print('مواد',len(ART),'المختار',sum(bool(a[0]) for a in ART.values()),'اللسان',sum(bool(a[1]) for a in ART.values()))
K=set(ART)
# --- الشواهد: كم مرة ترد الكلمة في مادتها
TF=defaultdict(Counter);TOT=Counter();WD=re.compile('[\u0621-\u064A]+')
clean=lambda t:re.sub('[\u064B-\u065F\u0670\u0640]','',t)
for k,a in ART.items():
    c=Counter()
    for r,t in a[0]:
        for w in WD.findall(clean(t)): c[nf(w)]+=1
        for g in re.findall(r'\(([^()]*)\)',clean(t)): # الكلمات المشروحة بين قوسين في المختار
            for w in WD.findall(g): c[nf(w)]+=6
    for r,q in a[1]:
        for w in WD.findall(clean(' '.join(q))): c[nf(w)]+=1
    for w,n in c.items(): TF[w][k]=n;TOT[w]+=n
P0=['','و','ف','ب','ك','ل','ء','وب','ول','فب','فل','وك','ال','وال','فال','بال','كال','لل','ولل','فلل','وبال','س','وس','فس','ءف','ءو','فك']
S0=['','اء','اءه','اءهم','اءكم','اءنا','ه','ها','هم','هما','هن','ك','كم','كما','كن','نا','ني','ي','ا','وا','ون','ين','ان','ات','ت','تم','تما','تن','ن','هي','يه','تين','تان','اه','اها','اهم','وه','وها','وهم','وهما','وني','ونه','ونها','ونهم','ونك','ونكم','وننا','ونني','تها','ته','تهم','تهما','تك','تكم','تنا','تي','تيه','اته','اتها','اتهم','اتكم','اتنا','اتي','يهم','يها','يهما','يهن','يكم','يك','ينا','تموه','تموها','تموهم','ناه','ناها','ناهم','ناك','ناكم','نه','نها','نهم','نك','نكم','نن','اني','انه','وهن','تهن','اتهن','كموه','هموه','وهن','اءهم','يني','ءون','يا','يات','يه','اوات','وات','وي','نيه']
PA=['','ا','ء','م','ت','ي','ن','است','مست','يست','تست','نست','ءست','ان','من','ين','تن','نن','مت','يت','تت','نت','ءن','مء','اس']
def sk(b):
    """جذور محتملة لساق بلا سوابق ولواحق، مع كلفة كل احتمال"""
    out={}
    def add(r,c):
        if r in K and (r not in out or out[r]>c): out[r]=c
    for a in PA:
        if not b.startswith(a): continue
        t=b[len(a):];ca=.0 if not a else .35 if len(a)<2 else .5
        if len(t)<2: continue
        if len(t)==4 and t[:2]==t[2:]: add(re.sub('[اوي]','W',t[0]+t[1]*2),.1+ca) # عسعس
        V=[(t,0)]
        if len(t)>3 and t[1] in 'تطد': V.append((t[0]+t[2:],.35)) # افتعل
        if len(t)>3 and t[0]=='ت' and a in('ا','م','ي','ن','ت','ء',''): V.append((('W'+t[1:]),.6)) # اتصل من وصل
        if a and t[0] in 'طظصضدذزثسش': V.append((t,.1)) # ازّمّل
        for u,c0 in V:
            # حذف حروف المد الداخلية
            if re.search('.اء.',u): u=u.replace('اء','ا',1) # فعائل
            C=[(u,0)]
            for i in range(1,len(u)):
                if u[i] in 'اوي' : C+= [(x[:i-(len(u)-len(x))]+x[i-(len(u)-len(x))+1:],c+.15) for x,c in C if i-(len(u)-len(x))>0]
            for x,c in C:
                k=re.sub('[اوي]','W',x);c=c0+c+ca
                if len(k) in(3,4,5): add(k,c+(.15 if 'W' in k else 0)+(.25 if len(k)>3 else 0))
                if len(k)==2:
                    mid=any(ch in 'اوي' for ch in u[1:-1])
                    add(k[0]+'W'+k[1],c+(.2 if mid else .35));add(k+k[1],c+(.3 if not mid else .7));add(k+'W',c+(.4 if u[-1] not in 'اي' else .2));add('W'+k,c+.5);add('ء'+k,c+.8)
                if len(k)==3:
                    if 'ء' in k: add(k.replace('ء','W'),c+.4)
                    if 'W' in k: add(k.replace('W','ء'),c+.5)
                    if k[1]==k[2]: add(k[:2]+'W',c+.7)
    return out
# كلمات كثيرة الورود يخطئها القياس لحذف في أصلها
IR={}
for r,L in {'أله':'الله لله اللهم اله الها الهه الهكم الهتنا الالهه','قول':'قل قلت قلنا قلتم قيل قالت قالوا قال يقول تقل يقل اقل نقل قائل قولوا تقولون يقولون','كون':'كن كنت كنتم كنا كنتن كان كانت كانوا يكون تكون يكن تكن نكن اكن يك تك نك اك كونوا يكونوا تكونوا يكونون نكون اكون مكان مكانا','رأي':'تر ترى يرى نرى ارى يروا تروا يرون ترون راى رات راوا ترني يريكم يريهم اريكم نريهم رايت ارايت','ربب':'رب ربك ربكم ربه ربها ربهم ربنا ربي ارباب ربهما','أنس':'ناس الناس للناس اناس انسان الانسان','موه':'ماء الماء مياه المياه','بين':'مبين المبين مبينا مبينه بين بينهم بينكم بينه بيننا بينها بينك بيني بينات البينات','دون':'دون دونه دونها دونهم دوني دونك دونكم','سبل':'سبيل سبيلا سبيله سبيلي سبل','جري':'تجري يجري جرت','شطن':'شيطان الشيطان شياطين الشياطين شيطانا','ولي':'اولياء ولي وليا وليكم وليهم مولى مولاكم مولانا تولى تولوا يتولى توليتم','أول':'اول الاول اولى الاولى الاولين الاولون اولون اولهم اولئك','أيد':'ايدكم ايده ايدك','يدي':'يد ايدي ايديهم ايديكم يدي يديه يداه ايديهما بايديهم بايديكم','أتي':'اوتوا اتى اتوا ياتي ياتيهم اتاهم اتيناهم اوتي يؤتي يؤتى اتينا يؤتون اتاكم اتيتم','دعو':'يدعون تدعون دعا يدعو ادعوا دعاء دعوا دعوه دعوني يدعوه ادعو','صير':'مصير المصير','كفي':'كفى','نسو':'نساء النساء نساءكم نسوه','أخذ':'اتخذ اتخذوا يتخذ يتخذون تتخذوا اتخذتم متخذ خذ خذوا خذها','جزي':'نجزي يجزي جزاء تجزي يجزون نجزيهم تجزون نجزى تجزى','وجد':'تجد يجد يجدوا تجدوا يجدون تجدون لتجدن ستجدني','شيأ':'نشاء يشاء شاء تشاء شئت شئتم شئنا شيء شيءا اشياء يشا تشاءون يشاءون شاءوا','وقي':'اتقوا اتق تقوى التقوى متقين المتقين المتقون تتقون يتقون اتقى يتق تتقوا تقيا متقون','أمم':'امه امم امام ام امهات امي امهاتكم اميون','يوم':'يومئذ يومءذ يوم ايام','سمو':'سماء السماء سماوات السماوات السموات اسم اسماء باسم بسم مسمى سماه','صلو':'صلاه الصلاه صلى يصلي صلوا صلوات مصلين المصلين يصلون يصل صلواتهم صلاتهم','زكو':'زكاه الزكاه تزكى يزكي','حيي':'حياه الحياه يحيي احيا حي احياء يحيى نحيي','أبو':'اب ابي ابا ابو اباءنا اباءهم اباءكم ابوه ابيه ابانا ابويه','أخو':'اخ اخي اخا اخو اخوه اخوان اخوانكم اخيه اخاه اخاهم اخوانهم','بنو':'ابن بني بنون بنين ابناء ابنه بنات ابني بنيه','ملك':'ملائكه الملائكه ملك ملاءكه الملاءكه ملاءكته'}.items():
    for w in L.split():
        assert key(r) in K,r
        IR[nf(w)]=key(r)
        IR[re.sub('^ا','ء',nf(w))]=key(r)
def rank(w):
    f=nf(w);S=defaultdict(float)
    for p in P0:
        if not f.startswith(p): continue
        g=f[len(p):]
        for z in S0:
            if z and not g.endswith(z) or len(g)-len(z)<2: continue
            b=g[:len(g)-len(z)] if z else g;cost=(.7 if len(g)==2 and p and 'ل' not in p else .0)+(.0 if not p else .25 if 'ال' in p or 'لل' in p else .5)+(.0 if not z else .25 if len(z)<2 else .15)
            for r,c in sk(b).items():
                e=0
                for q,wt in((f,1),(g,1),(b,.8),('ال'+b,.8)):
                    if q in TF and r in TF[q]: e=max(e,wt*(math.log(1+TF[q][r])+3*TF[q][r]/TOT[q]))
                v=e*1.15-2*(c+cost)
                if r not in S or S[r]<v: S[r]=v
                if not p and not z and len(b)==3 and key(b)==r: S[r]=max(S[r],v+1.6) # الكلمة هي الجذر نفسه
                elif len(b)==3 and key(b)==r and 'W' not in r: S[r]=max(S[r],v+.7)
    x=next((IR[y] for y in (f,*(f[len(p):] for p in ('و','ف','ب','ل','ال','وال','فال','بال','لل','ك') if f.startswith(p) and len(f)-len(p)>1)) if y in IR),0)
    if x: S[x]=99
    L=sorted(S.items(),key=lambda x:-x[1]);return L[:4]
if __name__=='__main__' and '--gold' in sys.argv:
    G={};U=str.maketrans({'ٱ':'ا'});cur=None
    for l in open(sys.argv[sys.argv.index('--gold')+1],encoding='utf8'):
        i,t,_,m=l.rstrip('\n').split('\t');i=i.rsplit(':',1)[0]
        if i!=cur: cur=i;W=''; R=''
        W+=t;x=re.search('ROOT:([^|]+)',m)
        if x: R=x[1]
        G[i]=(W,R)
    Q=json.load(open('hikma/quran/i.json',encoding='utf8'));q=json.load(open('hikma/quran/q.json',encoding='utf8'))['s'];ok=n=t3=no=0;bad=Counter();seen=Counter()
    V={}
    for i,(w,r) in G.items():
        if not r: continue
        a,b,c=map(int,i.split(':'));W=Q[a-1][b-1].split()
        nw=max(int(y.split(':')[2]) for y in [i])
        if (a,b) not in V: V[a,b]=sum(1 for y in q[a-1]['a'][b-1].split() if re.search('[\u0621-\u064A]',y))
        if len(W)!=V[a,b] or c>len(W): continue
        seen[(W[c-1],key(r))]+=1
    for (w,r),m in seen.items():
        L=[x[0] for x in rank(w)];n+=m
        if r not in K: no+=m
        if L and L[0]==r: ok+=m
        else: bad[(w,r,' '.join(L))]+=m
        if r in L: t3+=m
    print(f'كلمات {n} أول {ok/n:.3f} ضمن الأربعة {t3/n:.3f} جذر غير موجود {no/n:.3f}');print(bad.most_common(60));sys.exit()

# --- الإخراج. 🛑 نفس h32 في maana.js
def h32(w):
    x=2166136261
    for c in w: x=((x^ord(c))*16777619)&0xffffffff
    return x
from multiprocessing import Pool
def job(L): return [(w,' '.join(x[0] for x in rank(w))) for w in L]
if __name__=='__main__':
    C=Counter();ST=set()
    def eat(x,out):
        if isinstance(x,str): out.update(nf(w) for w in WD.findall(clean(x)))
        elif isinstance(x,list):
            for y in x: eat(y,out)
        elif isinstance(x,dict):
            for y in x.values(): eat(y,out)
    for q in ('hikma/quran/i.json',*glob.glob('hikma/nahj/*.json')): c=Counter();eat(json.load(open(q,encoding='utf8')),c);ST|=set(c)
    for q in glob.glob('hikma/quran/*/*.json')+glob.glob('hikma/hadith/*/*.json')+glob.glob('hikma/ilm/*/*.json'): eat(json.load(open(q,encoding='utf8')),C)
    for q in glob.glob('hikma/durus/*.html'): C.update({nf(w):3 for w in WD.findall(clean(re.sub('<[^>]*>',' ',open(q,encoding='utf8').read())))})
    V=sorted(w for w in ST|{w for w,n in C.items() if n>2}|{w for w,n in TOT.items() if n>2} if 1<len(w)<14)
    print('كلمات',len(V))
    with Pool() as p: R=[y for z in p.imap(job,[V[i:i+3000] for i in range(0,len(V),3000)]) for y in z]
    shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/w');os.makedirs(D+'/r')
    W=[{} for _ in range(512)];A=[{} for _ in range(512)];mis=0
    for w,r in R:
        if r: W[h32(w)&511][w]=r
        else: mis+=1
    for k,a in ART.items(): A[h32(k)&511][k]=[a[0],a[1]]
    for d,X in(('w',W),('r',A)):
        for i,x in enumerate(X): json.dump(x,open(f'{D}/{d}/{i}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print('بلا جذر',mis,'مواد',sum(map(len,A)))
