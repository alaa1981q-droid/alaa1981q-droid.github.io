#!/usr/bin/env python3
"""كتب النعي: يحوّل أربعة كتب من OpenITI إلى صيغة يقرأها ilm.py: python3 -I .dev/hikma/nai.py <مجلد الملفات الخام> <مجلد openiti>
الخام: nassar (النصاريات Shia004661)، anwar (الأنوار القدسية Shia003758)، abuhubb (ديوان محسن أبو الحب Rafed0001633).
الأبيات ملتصقة بالمصدر، فنفصل الأسطر فقط: لا تُزاد كلمة ولا تنقص ولا تُصحّح، وآخر البرنامج يقارن الكلمات بالأصل."""
import re,sys,os
D,O=sys.argv[1:];PG=r'PageV\d+P\d+'
def raw(f):
    t=open(f'{D}/{f}',encoding='utf8').read();t=t[t.index('#META#Header#End#')+17:].split('#####ENDNOTES')[0]
    return re.sub(r'\bms\d+\b|\ufeff','',t).replace('\n~~',' ')
words=lambda t:re.findall(r'[\u0621-\u064Aپچژگٱ]+',re.sub(PG,'',t))
# آخر الكلمة للقافية
def rh(w,n=2):
    w=re.sub(r'[^\u0621-\u064Aپچگ]','',w);w=re.sub('[أإآ]','ا',w).replace('ة','ه').replace('ى','ي');return w[-n:]
L=lambda t:len(re.sub(r'[^\u0621-\u064Aپچگ]','',t)) # طول الشطر بالحروف
BAD='أو|او|و|من|على|يا|لا|ما|لو|بس|اولا|ولا|يوم|كل|غير|امن|لعند|وين|هاي|اللي|ابن|چي|في'
def even(W,k): # يقسم الكلمات إلى عدد معلوم من الأشطر متقاربة الطول، والقافية ترجّح
    if k<2: return [W]
    T=L(' '.join(W))/k;x=max(range(1,len(W)-k+2),key=lambda x:-abs(L(' '.join(W[:x]))-T)+(4 if rh(W[x-1],1)==rh(W[-1],1) else 0)-(9 if re.fullmatch(BAD+'|يخويه|يحيدر|لگنه',W[x-1]) else 0));return [W[:x]]+even(W[x:],k-1)
def one_rhyme(part,long=0): # النصف الثاني: كل شطر بقافية الذي قبله، والنجمة ورقم الصفحة حدّان ثابتان
    segs=[];hem=[]
    for x in part.split('*'):
        c=[]
        for w in x.split():
            c.append(w)
            if w[0]=='@': segs.append((c,1));c=[]
        segs.append((c,0))
    prev='';pgs={id(c):int(i>0 and segs[i-1][1]) for i,(c,_) in enumerate(segs)}
    for c,end in segs:
        W=[w for w in c if w[0]!='@'];pg=[w for w in c if w[0]=='@']
        if W:
            n=len(W);best=None
            for m,off in(((21,0),) if long else ((17,0),)): # وزن قصير، ووزن أطول في آخر الكتاب
                B={}
                for j in range(1,n+1):
                    for i in range(max(0,j-9),j):
                        l=L(' '.join(W[i:j]));b=-10-(max(0,l-m)**2)/14-(max(0,m-l)**2)/9-(9 if j<n and re.fullmatch(BAD,W[j-1]) else 0)
                        e=rh(W[j-1]);cand=[(0,None,prev)] if i==0 else [(v[0],(h,i),rh(W[i-1])) for (h,i2),v in B.items() if i2==i]
                        for v,q,r in cand:
                            z=v+b+(13 if e==r else 9 if e[-1:]==r[-1:] else 0)
                            if (i,j) not in B or z>B[i,j][0]: B[i,j]=(z,q)
                z=max(v[0] for x,v in B.items() if x[1]==n)+off
                if best is None or z>best[0]: best=(z,B)
            B=best[1]
            def cut(k):
                R=[]
                while k: R.insert(0,W[k[0]:k[1]]);k=B[k][1]
                return R
            R=cut(max((x for x in B if x[1]==n),key=lambda x:B[x][0]))
            if long and not end and len(segs)>1 and c is not segs[0][0] and c is not segs[-1][0] and pgs[id(c)]==0 and len(R)%2: # بين نجمتين عدد زوجي
                w=max(2,2*round(L(' '.join(W))/42));R=even(W,w)
            hem+=R;prev=rh(W[-1])
        if pg and not hem: hem.append([])
        if pg: hem[-1]=hem[-1]+pg
        if (len(hem)%2==1 and end) or (len(hem)%2==0 and not end and W): hem.append([]) if end else hem.insert(len(hem)-1,[])
    return hem
def nassar():
    t=raw('nassar');t=re.sub(r'\n# ?|\s+',' ',t).replace('تمت#','')
    pages=[]
    def pg(m): pages.append(m[0]);return f' @{len(pages)-1}@ '
    t=re.sub(PG,pg,t);t=re.sub(r'(مسفر) (@\d+@) (مثل البدر بالظلمة ينور)',r'\1 * \3 \2',re.sub(r'\s+',' ',t));t=re.sub(r'(للميدان سدر) (@\d+@) (اوخلى الخيل بالهامات تعثر)',r'\1 * \3 \2',re.sub(r'(ابن الحسن يا قلبي تفطر) (?=خر)',r'\1 * ',t)) # نجوم ساقطة في المصدر، والصفحة تنتهي بنصف بيت
    i=t.index('الكون اظلم');out=[('h','المراثي بلسان أهل هذا العصر')]
    t=t[i:];H=r'((?:للسيد عبد المنعم(?: رحمه الله تعالى)?|للشيخ حسين الدجيلي رحمه الله|للشيخ محمد النقاش|للسيد ميرزا|في حق العباس \(ع\)|في وصية الحسين \(ع\) لزينب \(ع\)|خطاب للعباس \(ع\) عن لسان زينب \(ع\) بالخيام|الجواب|في عتاب الحسين \(ع\)|عتاب محمد بن الحنيفة|بعد الجواب عن لسان محمد بن الحنفية|في حق علي الاكبر|في ليلة \(الله أو لحد راح الكبر\) الحادي عشر|في رثاء العباس عليه السلام|للسيد حسين بن السيد طاهر)(?=[\s*]))'
    t=re.sub(r'\s+',' ',re.sub(r'(في وصية الحسين|عن|محمد|في ليلة \(الله أو لحد|الدجيلي) \* ',lambda m:m[0] if m[1] in('عن','محمد') and not re.match('لسان|بن الحنفية',t[m.end():]) else m[1]+' ',t));H1=r'للسيد عبد المنعم رحمه الله تعالى'
    mono=0
    for part in re.split(H,t):
        if re.fullmatch(H.replace('(?=[\\s*])',''),part): out.append(('h',part));mono=1;continue
        if mono:
            for q in re.split(r'(?=يمهر احسين وين احسينا طاح|دنهض يبو الشيمه وتعال|يا شبان بالله لا تونون|يحادي الظعن گلي وين تردون)',part):
                if q.strip(' *'): v=one_rhyme(q,bool(re.match('يمهر احسين وين احسينا طاح|يحادي الظعن گلي',q.strip(' *'))));out.append(('v',v))
            continue
        S=[s.split() for s in part.split('*')];ref='';hem=[]
        real=lambda s:[w for w in s if not w.startswith('@')]
        avg=sorted(L(' '.join(real(s))) for s in S)[len(S)//2]/2
        # النجمة تفصل شطري السطر، ورقم الصفحة آخر السطر دائمًا: فعدد الأشطر بين نجمتين زوجي، وقبل رقم الصفحة أو بعده فردي
        T=[]
        for n,s in enumerate(S):
            i=next((x for x,w in enumerate(s) if w.startswith('@')),-1)
            if 0<=i<len(s)-1: T+=[(s[:i+1],1),(s[i+1:],1)]
            else: T.append((s,1 if n in(0,len(S)-1) else 0))
        for s,odd in T:
            r=L(' '.join(real(s)))/avg;k=max(1,2*round((r-1)/2)+1) if odd else max(2,2*round(r/2))
            c=s;tot=L(' '.join(real(s)))
            for j in range(k-1):
                ra=rh(real(hem[-1])[-1]) if len(hem)%2 and real(hem[-1]) else '' # نحن في عجز السطر: نعرف قافية صدره
                m=len(hem)%2==1 and len(hem)>2 and ref and rh(real(hem[-2])[-1])[-1:]!=ref[-1:] # السطر الثاني من الرباعية: ينتهي بقافية القصيدة
                best=None;M=tot/(k-j)
                for x in range(1,len(c)):
                    if c[x-1].startswith('@'): continue
                    cum=L(' '.join(real(c[:x])));e=rh(c[x-1]);sc=-abs(cum-M)
                    if m:
                        if e==ref: sc+=8
                        elif e[-1:]==ref[-1:]: sc+=6
                    elif ra:
                        if e==ra: sc+=8
                        elif e[-1:]==ra[-1:]: sc+=5
                    if re.fullmatch('أو|او|و|من|على|يا|لا|ما|لو|بس|اولا|ولا|يوم|كل|غير',c[x-1]): sc-=9
                    if best is None or sc>best[0]: best=(sc,x)
                if not best: break
                x=best[1]
                while x<len(c) and c[x].startswith('@'): x+=1
                hem.append(c[:x]);tot-=L(' '.join(real(c[:x])));c=c[x:]
                if len(hem)%2==0:
                    e,q=rh(real(hem[-1])[-1]),rh(real(hem[-2])[-1])
                    if e[-1:]!=q[-1:] or not ref: ref=e
            hem.append(c)
        out.append(('v',hem))
    return out,pages
def anwar(): # الأبيات مرقمة «١ صدر * عجز»: [رقم، صدر، عجز، صفحة]، وعناوين الأقسام للمصحح فتُحذف
    t=raw('anwar');t=re.sub(r'\n# ?|\s+',' ',t).split('PageV00P181')[0];V=[];pg=11
    t=re.sub(r'\(\d+\)','',t);t=re.sub(r'"[^"*]{1,110}"',' ',t).replace('"',' ')
    for x in re.split(r'(PageV00P\d+)',t):
        if x.startswith('Page'): pg=int(x[-3:]);continue # الرقم في رأس صفحته
        for m in re.finditer(r'(?:^|(?<=\s))(\d+) ([^\d]+)',x):
            a=m[2].split('*');V.append([int(m[1]),one(a[0]),one(a[1] if len(a)>1 else '').strip(' -'),pg])
            if len(a)==3: # سقط رقم البيت التالي: نفصل آخر الشطر عن أوله بالطول
                w=a[1].split();k=min(range(1,len(w)),key=lambda j:abs(L(' '.join(w[:j]))-L(' '.join(w[j:]))));k-=w[k-1] in('لقد','وحق');V[-1][2]=one(' '.join(w[:k]));V.append([V[-1][0]+1,one(' '.join(w[k:])),one(a[2]),pg])
    return V
one=lambda t:' '.join(t.split())
AS=lambda t:t.replace('زينب (ع)','زينب عليها السلام').replace('(ع)','عليه السلام')
# النصاريات: بداية كل مشهد (أول السطر)، والتسمية للموقع لأن القصيدة في الأصل متصلة بلا عناوين
SCENE=[('الكون اظلم ايعج','نعي الأنصار'),('سبق للحرب عبد الله','عبد الله بن مسلم'),('نزل عباس يتمرضع','أبو الفضل العباس'),('شل اطرادها','علي الأكبر'),('ردها احسين للصبوان','القاسم بن الحسن'),('غديتوا طبق','الإمام الحسين وحيدًا، والإمام السجاد'),('رده احسين للخيمه','عبد الله الرضيع'),('گام احسين يمشي يم','الوداع'),('سدر واعلن ابحد','مصرع الإمام الحسين'),('هوى والمهر قام','جواد الإمام الحسين'),('فرن يمه ايجلبن','زينب عند أخيها الحسين'),('راس احسين فوق الرمح مسفر','رأس الإمام الحسين'),('اجت سكنه تصيح الله واكبر … يبويه','سكينة عند أبيها'),('بچت زينب أو صدت للمدينه','زينب تنادي جدها وأهلها'),('اويلي علخيم','هجوم الخيل وحرق الخيام')]
# الأنوار القدسية: مواضع الرثاء وحدها، بأرقام أبيات الديوان
RITHA=[('فاطمة الزهراء عليها السلام',[(322,344)]),('الإمام الحسن عليه السلام',[(416,417),(429,435)]),('الإمام الحسين عليه السلام',[(520,566),(570,571)]),('الإمام السجاد عليه السلام',[(617,671)]),('الإمام الباقر عليه السلام',[(744,751),(753,754),(758,758)]),('الإمام الصادق عليه السلام',[(851,858),(862,866)]),('الإمام الكاظم عليه السلام',[(937,964)]),('الإمام الرضا عليه السلام',[(1056,1071)]),('الإمام الجواد عليه السلام',[(1145,1172)]),('الإمام الهادي عليه السلام',[(1258,1272)]),('الإمام العسكري عليه السلام',[(1353,1372)]),('الإمام المهدي عليه السلام',[(1470,1476),(1478,1486)]),('زينب الكبرى عليها السلام',[(1509,1521),(1523,1546)]),('علي الأكبر عليه السلام',[(1579,1607)]),('أبو الفضل العباس عليه السلام',[(1640,1673)]),('عبد الله الرضيع عليه السلام',[(1691,1695),(1700,1732)]),('القاسم بن الحسن عليه السلام',[(1755,1781)]),('مسلم بن عقيل عليه السلام',[(1799,1832)])]
def diwan(): # مراثي أهل البيت من الديوان بلا تعليقات المحقق، ولا القصائد التي فيها ذم أشخاص بأسمائهم
    t=raw('abuhubb').replace('ألأ','الأ').replace('ألإ','الإ').replace('ألله','الله').replace('إبن','ابن').replace('إست','است');R=[];pg='';T=''
    for b in re.split(r'\n(?=### )',t):
        h,_,x=b.partition('\n');h=re.sub(r'^#+ ?\|*\s*','',h).strip()
        n=re.findall(PG,b)
        if h.startswith('**') and 'التعليق' not in h:
            V=[]
            for l in x.split('\n'):
                m=re.match(r'(?:# )?(PageV\d+P\d+)? *\d+ (.+?)%~%(.*)',l)
                if m: V.append((m[1] or '',one(re.sub(PG,'',m[2])),one(re.sub(PG,'',m[3]))))
            h=one(re.sub(PG,'',h.strip('* :')))
            if V and re.search('رثا|راثيا|يرثي|مصا[بئ]|شهداء الطف|الشهداء الكرام|الطف|سبي|يستنهض|بكربلاء',h) and re.search('عليه|عليهم|الطف|بكربلاء|الرسول|رضي|رضوان|شهداء',h) and not re.search('زفاف|المرحوم|الشيخ |السيد |الكرامة',h):
                bad=re.search(r'تيم\b|تيما|زنيم|وعدي|عديها|نعثل|سقيفة|قنفذ|حبتر|أدلم|عتيق|الجبت|الطاغوت',' '.join(a+' '+c for _,a,c in V))
                print('قصيدة' if not bad else 'تُركت',len(V),T,'|',h[:70],'|',bad and bad[0],file=sys.stderr)
                if not bad: R.append((T if T=='جددوا الحزن' else T+': '+re.sub(r'^(?:وهي|قالها|أنشأها|أنشاها|نظمها|قال) ','',re.sub(r' (?:في )?سنة \d+ ه|عام \d+ ه$','',h)).replace('إبن','ابن').replace('إست','است')  .replace('راثيا ','في رثاء ').strip(),V,pg)) # عنوان الأولى في الطبعة «في رثاء الإمام الحسن» وأبياتها في الحسين
        elif not h.startswith(('*','(')): T=h
        if n: pg=n[-1]
    return R
if __name__=='__main__':
    def save(n,T):
        d=f'{O}/nai_/data/{n}/{n}';os.makedirs(d,exist_ok=True);open(f'{d}/{n}.Nai-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+'\n'.join(T)+'\n');print(n,len(T),'سطر')
    bt=lambda a,b:'# '+' … '.join(x for x in(a,b) if x)
    # ١ النصاريات
    # كلمات وقعت في الشطر المجاور: (آخر الشطر، أول الذي بعده، عدد الكلمات: موجب يرجع إلى الأول، وسالب يتقدم إلى الثاني)
    MV=[('الخيم','تصفر بس',1),('نجم','تزهر الكل',1),('والمهر','فر شبك',1),('بالنصر','مستر يا',1),('گصر ترى','گلبي',-1),('والهضم','مر شوفوا',1),('ما اگدر','اصبر گام',1),('اجناح يحيدر','بالخيم',-1),('العدوان يخويه','اشلون',-1),('بچن عنده','أو عليه',-2),('الميدان لگنه','يلوج',-1),('محزون يخويه','البيك',-1),('تحنه','يا طارشي',0)]
    o,P=nassar();T=[]
    for k,v in o:
        if k=='h': continue
        for i in range(len(v)-1):
            j=i+1 if v[i+1] or i+2>=len(v) else i+2
            a=' '.join(w for w in v[i] if w[0]!='@');b=' '.join(v[j])
            for x,y,n in MV:
                if n and a.endswith(x) and b.startswith(y): m=v[i]+v[j];c=len(v[i])+n;v[i],v[j]=m[:c],m[c:];sc=list(SCENE);got=[]
    for k,v in o:
        if k=='h': H=AS(v);first=1;continue
        E=[' '.join(x) for x in v];rows=[(E[i],E[i+1] if i+1<len(E) else '') for i in range(0,len(E),2)]
        for a,b in rows:
            got+=(a+' '+b).split();pgs=[P[int(x)] for x in re.findall(r'@(\d+)@',a+' '+b)];a,b=[one(re.sub(r'@\d+@','',x)) for x in(a,b)]
            if sc and bt(a,b)[2:].startswith(sc[0][0]): T.append('### | '+sc.pop(0)[1]);first=0
            elif first and a: T.append('### | '+(H+': ' if H else '')+(a if H.startswith('لل') or H=='الجواب' else '')if H!='المراثي' else '');first=0;T[-1]=T[-1].rstrip(': ')
            if a or b: T.append(bt(a,b))
            T+=pgs
    assert not sc,sc;save('Nassariyyat',T)
    # المطابقة: كلمات الأصل نفسها وبترتيبها
    W=words(raw('nassar').replace('تمت#',''));W=W[W.index('الكون'):];G=words(' '.join(re.sub('^### .*','',x) if x.startswith('###') else x for x in T));X=[w for h in o if h[0]=='h' for w in words(h[1])]
    from collections import Counter
    print('مفقود',list((Counter(W)-Counter(G)-Counter(X)).items())[:20],'زائد',list((Counter(G)-Counter(W)).items())[:20])
    # ٢ مختارات الأنوار القدسية
    V={v[0]:v for v in anwar()};T=[]
    for h,R in RITHA:
        T.append('### | '+h)
        for a,b in R:
            for n in range(a,b+1):
                if n not in V: print('رقم ساقط في المصدر',n);continue
                _,x,y,p=V[n];assert x and y and len(x.split())<9 and len(y.split())<9,V[n]
                T+=[bt(x,y)]
                if V.get(n+1,[0,0,0,p])[3]!=p or n==b: T.append(f'PageV00P{p:03}')
    save('AnwarMukhtar',T)
    # ٣ ديوان محسن أبو الحب
    T=[]
    for h,v,pg in diwan():
        T.append('### | '+h.replace('إبن','ابن'))
        for i,(p,a,b) in enumerate(v):
            if p: T.append('PageV00P%03d'%(int(p[-3:])-1)) # العلامة هنا أول الصفحة
            T.append(bt(a,b))
        T.append(pg if False else 'PageV00P%03d'%int(([p for p,_,_ in v if p] or [pg])[-1][-3:]))
    save('AbuHubb',T)
    # ٤ مثير الأحزان
    t=raw('ibnnama').replace(' * ',' … ');t=re.sub(r'^\s*','',t);T=[]
    H={'المقصد الأول (':'المقصد الأول: في الأحوال السابقة لقتال آل الرسول','المقصد الثاني في وصف موقف النزال':'المقصد الثاني: في وصف موقف النزال','المقصد الثالث في الأمور اللاحقة':'المقصد الثالث: في الأمور اللاحقة لقتله وسبي ذريته'}
    for a,h in H.items():
        assert t.count(a)==1,a;t=t.replace(a,'\n### | '+h+'\n# '+a)
    save('MuthirAhzan',['### | مقدمة المؤلف']+[one(l) for l in t.split('\n') if one(l)])
