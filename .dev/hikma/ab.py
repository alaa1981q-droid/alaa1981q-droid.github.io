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
if __name__=='__main__':
    book('1383Muzaffar.Mantiq','1383Muzaffar',[(4628,7,504,0)])
    if all(os.path.exists(f'{D}/5061_{p}.html') for p in range(1,77)): book('1383Muzaffar.UsulFiqh','1383Muzaffar',[(5058,49,256,0),(5059,3,165,0),(5060,5,263,0),(5061,4,76,0)])
