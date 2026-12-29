#!/usr/bin/env python3
"""يحوّل صفحات ablibrary.net المسحوبة إلى صيغة OpenITI ليقرأها ilm.py: python3 -I .dev/hikma/ab.py <مجلد الصفحات> <مجلد openiti>
المتن فقط: الهوامش (أكثرها للمحققين) وأرقامها، ومقدمات الناشر، وتقريظ آخر «المنطق» لا تدخل."""
import re,html,os,sys
D,O=sys.argv[1:]
def page(b,p):
    s=open(f'{D}/{b}_{p}.html',encoding='utf8').read();s=s[s.find('imp-noto'):];out=[];fl=False
    for m in re.finditer(r'<div class="mb-2"([^>]*)>|<span class="select-text whitespace-pre-line ?">(.*?)</span>|data-abl-content="(\w+)"',s,re.S):
        if m[2] is not None:
            if not fl: out.append(html.unescape(re.sub('<[^>]+>','',m[2])))
        else: fl=m[3]=='footnote'
    return '\n'.join(out)
def tidy(t):
    t=re.sub(r'(?<!\d )\( ?\d{1,2} ?\)(?! ?[-:])','',t) # أرقام الهوامش
    t=re.sub(r'(?<=\S)(?<!\d) \( ?\d{1,2} ?\)','',t)
    t=re.sub(r'\* ?\( ?(.*?) ?\) ?\*',r'﴿\1﴾',t)
    t=re.sub(r'\( +','(',t);t=re.sub(r' +([)،.؛:؟!])',r'\1',t);t=t.replace('لأ أنه','لأنه').replace('ه‍','هـ').replace('\u200d','')
    return re.sub(r'\s+',' ',t).strip()
BIG=r'(?:الباب|المقصد|المدخل|المقدمة|الخاتمة|خاتمة|تمهيد|الجزء|الفصل|الصناعات|صناعة)(?:\s|$|:)'
BARE=re.compile(r'(?:(?:الباب|الفصل|المقصد|الجزء|المبحث) (?:ال\w+)(?: عشر)?|المقدمة|الخاتمة|خاتمة) ?:?$')
END=re.compile(r'[.:؟!؛»﴾\d)]$')
def book(n,a,V):
    L=[];H=0;prev='.';num=''
    for v,(b,p0,p1,skip) in enumerate(V,1):
        for p in range(p0,p1+1):
            T=[x.strip() for x in page(b,p).split('\n')]
            if p==p0 and skip: T=T[next(i for i,x in enumerate(T) if re.match(skip,x)):]
            for i,l in enumerate(T):
                if not l or not re.search(r'[\w]',l) or re.match(r'انتهى الجزء|ويليه الجزء',l): continue
                q=re.match(r'^- ?(\d+) ?-$',l)
                if q: num=q[1]+'. ';prev='.';continue
                x=tidy(l);nx=next((y for y in T[i+1:] if y),'')
                new=bool(END.search(prev)) or prev=='#'
                if BARE.match(x): L.append('### | '+x.rstrip(' :'));H+=1;prev='@';num='';continue # «الباب الثاني» وحده، وعنوانه في السطر التالي
                if prev=='@':
                    prev='#'
                    if len(x)<46 and not x.endswith('.') and not BARE.match(x) and not num:
                        c=x.endswith(':') and x.count(' ')<1
                        if not c: L[-1]+=': '+x.rstrip(' :');continue
                    new=True
                # العنوان: سطر قصير مستقل بعد نهاية فقرة، ينتهي بنقطتين أو بلا علامة
                ok=re.search(r'[أ-ي]{3}',x) and not re.search(r'[=×/}\[\]>]|(?:^| )[بحسم] [بحم](?: |$)',x) and not re.match(r'(?:[وف](?!اجب|ضع|جوب|حدة|قوع|صف|ائدة|رق|عل|كر|روع|ور)|ظهر|المفروض|على |أو |ثم |إن |إذا |لأ|لو |لما |من |في كل|أما |وعليه|إذن |أولا - |بما تقدم|صدقت|لصدق|كل [بحم] |كل مجتر|كلما |العدد |الشئ |زيد |المدعى|شهادة قول|الباب الأول: في|مكة |صغرى|عرف |ينقسم|لهذا|لل)',x) and (re.match(BIG,x) or len(nx)>44 or re.search(r'[.:]$',nx) or re.match(r'-? ?\d',nx))
                if new and x and ok and len(x)<56 and (num or re.match(BIG,x) or (not re.search(r'[.،؛؟!»﴾]$',x) and not re.match(r'^(?:\d|[-–(«]|[أ-ي] ?-)',x) and (len(x)<42 and not x.endswith(':') or x.endswith(':') and len(x)<40 and not re.match(r'(?:قلنا|قال|فنقول|نقول|مثل|مثال|أو|أي|وهي|وهو|هي|هو|وذلك|توضيح|أولا|ثانيا|و(?:ال)?\w+ (?:أن|على|في)\b|ف\w+ ?:|هكذا|وهكذا|كما|لأن|بيان ذلك|تنبيه ذلك|والجواب|الجواب|و\w+ ?:)',x)))) and nx:
                    t=re.sub(r' ?\(\d+\)$','',x.rstrip(' :'))
                    if L and L[-1].startswith('### | ') and re.match(BIG,L[-1][6:]) and not num and len(L[-1])<40 and L[-1][6:].count(' ')<2: L[-1]+=': '+t # «الباب الأول» ثم عنوانه
                    else: L.append('### '+('| ' if re.match(BIG,t) and not num else '|| ')+num+t);H+=1
                    num='';prev='#';continue
                if num: x=num+x;num=''
                if new or not L or L[-1][0]!='#' or prev=='#': L.append('# '+x)
                else: L[-1]+=' '+x
                prev=x
            if L:
                if L[-1][:3]=='###': L.append(f'PageV{v:02}P{p:03}')
                else: L[-1]+=f' PageV{v:02}P{p:03}'
    L=[re.sub(r'" ?([^"]*?) ?"(?!\w)',r'«\1»',x) for x in L] # الاقتباس بعد وصل الأسطر
    d=f'{O}/ab/data/{a}/{n}';os.makedirs(d,exist_ok=True);open(f'{d}/{n}.Ablibrary-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+'\n'.join(L)+'\n');print(n,len(L),'عنوان',H);return L
# الكتابان القواعد الجلية والشواهد الربوبية: كل جملة في سطر، والعناوين كلمات معروفة
def lines(b,p):
    s=open(f'{D}/{b}_{p}.html',encoding='utf8').read();s=s[s.find('imp-noto'):].split('<section data-abl-content="footnote"')[0].split('<nav')[0]
    return [x.strip() for x in html.unescape(re.sub(r'<[^>]*>','\n',s[s.find('>')+1:])).split('\n') if x.strip()]
def book2(n,a,b,p0,p1,first,big,small,stop='\0',fix=()):
    L=[];H=0;prev='.';said='';pend=0
    for p in range(p0,p1+1):
        n0=len(L)
        for x in lines(b,p):
            if x.startswith(stop): break
            cut=re.search(r'[^.:] ?\( ?\d ?\)$',x);x=tidy(re.sub(r'« ?\d{1,2} ?»','',x))
            if not re.search(r'\w',x):
                if x and L and L[-1][0]!='#' or x and L and L[-1][:3]!='###': L[-1]+=x
                continue
            if pend:
                g=re.match(r'(.{2,125}?)(?:[.،:](?: (.*))?)?$',x) if pend==2 else re.match(r'((?:في|فيما|أن) [^.،:]{4,125})(?:[.،:] ?(.*))?$',x) # العنوان في السطر التالي، وقد يقطعه رقم هامش
                if g:
                    L[-1]+=(' ' if pend==2 else ': ')+g[1].strip();prev='.';pend=2 if cut and not g[2] else 0
                    if not g[2]: continue
                    x=g[2]
                pend=0
            if len(x)<90 and (prev[-1] in '.:؟!»﴾#' or first and re.match(rf'(?:{big}|{small}).{{0,14}}$',x) and len(x.split())<5) and (re.match(big,x) or re.match(small,x)):
                g=re.match(big,x);t=re.sub(r'^\[ ?(.*?) ?\]$',r'\1',re.sub('^أمّا ','',x.rstrip(' .:')));L.append(('### | ' if g else '### || ')+t);H+=1;prev='#';pend=int(bool(first and len(t.split())<4 and not t.startswith('حكمة')))
                if said: L.append('# '+said);prev=said;said='';prev='قال'
                continue
            if x in('قال:','قال :'): said='قال:';prev='.';continue
            if said: x=said+' '+x;said=''
            if prev[-1] in '.:؟!»﴾#' and x[0] not in '،.؛:': L.append('# '+x)
            else: L[-1]+=('' if x[0] in '،.؛:' else ' ')+x
            prev=x
        if L:
            q=f'PageV01P{p-2:03}'
            if L[-1][:3]=='###': L.append(q);prev='#'
            else: L[-1]+=' '+q
    T='\n'.join(L)
    for x,y in fix: assert T.count(x)==1,x;T=T.replace(x,y)
    d=f'{O}/ab/data/{a}/{n}';os.makedirs(d,exist_ok=True);open(f'{d}/{n}.Ablibrary-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+T+'\n');print(n,len(L),'عنوان',T.count('### '));return L
# كسر أصنام الجاهلية: كل فقرة في سطر. زيادات المحقق بين المعقوفين تبقى كلماتها داخل الجمل وتُحذف أرقام الفصول التي أضافها، ومقدمته الفارسية وهوامشه وفهارسه لا تدخل
def book3(n,a,b,p0,p1,off,small):
    L=[];H=0;prev='.'
    for p in range(p0,p1+1):
        for x in lines(b,p):
            x=re.sub(r' ?« ?\d{1,3} ?» ?',' ',x);x=re.sub(r'^فصل ?\[ ?\d+ ?\]','فصل',x);x=tidy(re.sub(r' ?[\[\]] ?',' ',x))
            if not re.search(r'\w',x):
                if x and x!='.' and '*' not in x and L and L[-1][0]=='#': L[-1]+=x
                continue
            g=re.match(r'المقالة ال|(?:ال)?خاتمة(?: |$)|(?:ال)?مقدمة(?: |$)|المقدّمة|ديباجه',x) if prev[-1] in '.:؟!»﴾#' or p==p0 or x.startswith('المقالة ال') and ' في ' in x[:24] else None
            h=re.match(r'فصل في ',x) or len(x)<34 and re.match(small,x) and x[-1] not in '.؛،'
            if prev and (g or h):
                t='مقدمة المؤلف' if x=='ديباجه' else re.sub(r'^(المقالة \S+|فصل|خاتمة|المقدّمة) (?=في )',r'\1: ',x.rstrip(' .:'));w=t.split()
                L.append(('### | ' if g else '### || ')+(t if len(w)<16 else ' '.join(w[:12])+'…'));H+=1;prev='#'
                if len(w)>=16: L.append('# '+x);prev='.'
                continue
            if prev[-1] in '.:؟!»﴾#' and x[0] not in '،.؛:': L.append('# '+x)
            else: L[-1]+=('' if x[0] in '،.؛:' else ' ')+x
            prev=x
        q=f'PageV01P{p-off:03}'
        if L[-1][:3]=='###': L.append(q);prev='#'
        else: L[-1]+=' '+q
    d=f'{O}/ab/data/{a}/{n}';os.makedirs(d,exist_ok=True);open(f'{d}/{n}.Ablibrary-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+'\n'.join(L)+'\n');print(n,len(L),'عنوان',H);return L
# المقتلان (المقرم والخوارزمي): صفحات الموقع بشكلها الجديد. المتن فقط: لا ترجمة المؤلف ولا مقدمات الناشر والمحقق ولا الهوامش ولا خاتمة الناشر ولا الفهارس
import json
_D=re.compile('[\u064b-\u0652\u0670\u0640]');_n=lambda t:re.sub('[اأإآٱءؤئ،.؛:»)؟!]','',_D.sub('',t)).replace('ى','ي') # للمطابقة فقط: بلا ألفات وهمزات لاختلاف رسمها
def lines4(b,p):
    s=open(f'{D}/{b}_{p}.html',encoding='utf8').read();s=s[s.find('itemProp="articleBody"'):]
    s=s[s.find('imp-noto'):].split('<section data-abl-content="footnote"')[0].split('<nav')[0]
    return [x.strip() for x in html.unescape(re.sub(r'<[^>]*>','\n',s[s.find('>')+1:])).split('\n') if x.strip()]
def quran(t,Q): # الآية في النسخة مشكولة بلا أقواس: تُحاط بقوسين إذا طابقت المصحف، ونصها لا يتغير
    W=t.split(' ');i=0;R=[]
    while i<len(W):
        j=i
        if _D.search(W[i]) and W[i][0] not in '(«':
            k=i;g=' '
            while k<len(W) and re.match('[ء-ي]',W[k]):
                g+=_n(W[k])+' '
                if g not in Q: break
                k+=1
                if W[k-1][-1] in '،.؛:»)؟!': break
            while k>i and not _D.search(W[k-1]): k-=1
            if k-i>2 and sum(len(_D.findall(w))>1 for w in W[i:k])*2>=k-i: j=k
        if j>i:
            e=re.search(r'[،.؛:»)؟!]*$',W[j-1])[0];x=' '.join(W[i:j]);R.append('﴿'+(x[:-len(e)] if e else x)+'﴾'+e);i=j
        else: R.append(W[i]);i+=1
    return re.sub(r'﴿([^﴾]{20,60}?) (الحمد لله رب.?)﴾',r'﴿\1﴾ \2',' '.join(R)) # حمد المؤلف بعد البسملة ليس من الآية
def book4(n,a,V,big,head):
    Q=' '+re.sub(' +',' ',_n(' '.join(x for S in json.load(open('hikma/quran/i.json',encoding='utf8')) for x in S)))+' '
    L=[];prev='.';H=0;A=0
    for v,(b,p0,p1,first) in enumerate(V,1):
        if first: L.append('### | '+first);H+=1;prev='#'
        for p in range(p0,p1+1):
            for x in lines4(b,p):
                x=re.sub(r' ?« ?\d{1,2} ?»','',x).replace('للّه','لله').replace('اللّه','الله').replace('السّلام','السلام');x=re.sub(r'^\[ انتهى .*\]$','',x)
                vs=re.fullmatch(r'([^*]{8,70}?) \* ([^*]{8,80})',x)
                if vs: x=tidy(vs[1])+' … '+tidy(vs[2])
                else: x=tidy(x.replace(' * ',' '))
                x=re.sub(r'« +','«',re.sub(r' +»','»',x))
                if not re.search('[ء-ي]',x): continue
                y=re.sub(r'^\d+ ?- ?','',x)
                if not vs and (p>22 and re.match(big,x) if hasattr(big,'match') else x in big): 
                    if '### | '+x.rstrip(' .:') not in L: L.append('### | '+x.rstrip(' .:'));H+=1
                    prev='#';continue
                if not vs and head(x,y,p): L.append('### || '+y.rstrip(' .:'));H+=1;prev='#';continue
                q=quran(x,Q);A+=q.count('﴿')
                if vs or prev[-1] in '#…' or re.search(r'[.:؟!»﴾]$',prev) or not L[-1].endswith(f'P{p-1:03}'): L.append('# '+q)
                else: L[-1]+=' '+q
                prev='…' if vs else x
            m=f'PageV{v:02}P{p:03}'
            if L[-1][:3]=='###': L.append('# '+m)
            else: L[-1]+=' '+m
    d=f'{O}/ab/data/{a}/{n}';os.makedirs(d,exist_ok=True);open(f'{d}/{n}.Ablibrary-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+'\n'.join(L)+'\n');print(n,len(L),'عنوان',H,'آية',A);return L
MQB=('نهضة الحسين عليه السلام','حديث كربلاء','السفر إلى العراق','ليلة عاشوراء','يوم عاشوراء','حوادث بعد الشهادة','السفر من كربلاء','في الكوفة','السبايا إلى الشام','إلى المدينة','يوم الأربعين','المراثي')
def mqh(x,y,p): # عناوين المؤلف: سطر قصير مستقل بلا علامة ترقيم
    if '…' in x or p>=398: return False
    if y!=x: return len(y)<48 and bool(re.match('رأي|كلام|كتاب|قول',y))
    return len(x)<40 and not re.search(r'[.،:؛؟!»)﴾]$',x) and not re.match(r'[\d(«-]|وأسد|ولا أخاف|ذاك الذي|ثمت |ضرب غلام|تالله ',x)
QF=[('# الأوّل في التناقض حدّوه','### || البحث الأوّل: في التناقض\n# حدّوه'),('# قال: البحث الرابع: في لوازم الشرطيات أما','### || البحث الرابع: في لوازم الشرطيات\n# قال: أما')]
if __name__=='__main__':
    if os.path.exists(f'{D}/4628_7.html'): book('1383Muzaffar.Mantiq','1383Muzaffar',[(4628,7,504,0)])
    if all(os.path.exists(f'{D}/5061_{p}.html') for p in range(1,77)): book('1383Muzaffar.UsulFiqh','1383Muzaffar',[(5058,49,256,0),(5059,3,165,0),(5060,5,263,0),(5061,4,76,0)])
    if os.path.exists(f'{D}/8186_418.html'): book2('0726CallamaHilli.QawacidJaliyya','0726CallamaHilli',8186,181,417,0,r'\[ ?خطبة الكتاب|أمّا (?:المقدّمة|الخاتمة)$|المقالة |الأولى في المفردات',r'البحث ال|الفصل ال|القسم ال\S+ ?:(?! وهو)|الأوّل:? في م|الرابع: في لوازم|في التناقض$|أقسام الم(?:تصلات|نفصلات)','وجاء في آخر نسخة',[
        ('# المقالة الأولى في المفردات وفيها','### | المقالة الأولى في المفردات\n# وفيها'),
        ('# قال: القسم الرابع: ما يتركب من الحملية والمنفصلة وهو','### || القسم الرابع: ما يتركب من الحملية والمنفصلة\n# قال: وهو'),
        ('# قال: و أمّا الخاتمة ففيها','### | الخاتمة\n# قال: ففيها'),*QF])
    if all(os.path.exists(f'{D}/7550_{p}.html') for p in range(1,380)): book2('1050MullaSadra.ShawahidRububiyya','1050MullaSadra',7550,3,379,1,r'المشهد ',r'الشاهد ال|الإشراق ال|الباب ال|حكمة (?:أخرى )?(?:مشرقية|عرشية|قرآنية)$',fix=[
        ('# بسم الله الرحمن الرحيم الحمد لله الذي تجلى','### | مقدمة المؤلف\n# بسم الله الرحمن الرحيم الحمد لله الذي تجلى'),
        ('# وفيه شواهد الأول: في الوجود وفيه','# وفيه شواهد:\n### || الشاهد الأول: في الوجود\n# وفيه'),
        (' طرائق ثلاثة الطريقة الأولي',' طرائق ثلاثة\n# الطريقة الأولي')])
    if all(os.path.exists(f'{D}/8249_{p}.html') for p in range(101,327)): book3('1050MullaSadra.KasrAsnam','1050MullaSadra',8249,101,326,98,r'(?:تنبيه|وهم و|كشف |تأييد و|ذكر تنبيهي|نقاوة|تلويح|تذكرة|هداية|شكّ و|تتميم|زيادة إفصاح|تسجيل|وصيّة إلهيّة)')
    if all(os.path.exists(f'{D}/8693_{p}.html') for p in range(24,422)): book4('1391Muqarram.MaqtalHusayn','1391Muqarram',[(8693,24,421,0)],MQB,mqh)
    if all(os.path.exists(f'{D}/{b}_{z}.html') for b,z in((8694,358),(8695,293))): book4('0568Khwarizmi.MaqtalHusayn','0568Khwarizmi',[(8694,13,358,'مقدمة المؤلف'),(8695,3,293,'تتمة الفصل الحادي عشر: يوم عاشوراء ومقتله عليه السلام')],re.compile(r'الفصل ال\S+(?: عشر)? في '),lambda x,y,p:0)
