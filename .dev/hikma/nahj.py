#!/usr/bin/env python3
"""يبني hikma/nahj من OpenITI: python3 -I .dev/hikma/nahj.py <مجلد openiti/0425ah>
المتن: جمع الشريف الرضي (ت 406) بنسخة محمد عبده بعد حذف حواشيه في المدوّنة. هنا يُزال ترقيم المدوّنة وأرقام الحواشي المتبقية فقط، وتُفصل نصوص التصقت."""
import sys,re,json,glob,os
s=open(glob.glob(sys.argv[1]+'/data/0406SharifRadi/*Nahj*/*Shia*-ara1.mARkdown')[0],encoding='utf8').read().split('#META#Header#End#')[1]
# سطر تابع بعد العنوان: أغلبه أول النص، إلا إذا كان العنوان نفسه مقطوعًا
def nl(m):
    h=re.sub(r'ms\d+','',m[1]).strip()
    return m[1]+(' ' if h.endswith('عليه') or h.count('(')>h.count(')') or h.endswith('قبر رسول الله)') else '\n# ')
s=re.sub(r'^(### \|\| [^\n]*)\n~~',nl,s,flags=re.M)
s=re.sub(r'Page\w+|ms\d+','',s.replace('\n~~',' ')).replace('~~',' ')
def one(t): return re.sub(r'\s+',' ',t).strip()
def text(b):
    P=[]
    for l in re.sub(r'^### \|\|\| ?','# ',b,flags=re.M).split('\n'):
        l=re.sub(r'\(\*\)','',l); l=re.sub(r'%~%|\*',' … ',l); l=re.sub(r'\(\d+(?!\))|\d+( ?-)?|-\s*$','',l).replace('( )','')
        for t in l.split('#'):
            t=re.sub(r' ([،.؛:؟])',r'\1',one(t)); t=re.sub(r'\( ',r'(',t).replace(' )',')')
            if t: P.append(t)
    # سطر مقطوع في وسط الجملة عند رأس الصفحة يعود إلى ما قبله
    R=[]
    for t in P:
        if R and not re.search(r'[.:؟!)"…]$',R[-1]) and '…' not in t: R[-1]+=' '+t
        else: R.append(t)
    return R
def head(h):
    h=one(re.sub(r'\d+','',h)).lstrip('- '); h=re.sub(r'^\((.*?)\)?:?$',r'\1',h) if h.startswith('(') and h.count('(')<=1 else h
    h=re.sub(r'\) \(',' ',h).strip(' ()') if h.count('(')==h.count(')') and h.startswith('(') and h.endswith(')') else h
    if h.count(')')>h.count('('): h=h.replace(')','',1)
    return one(re.sub(r'" ?([^"]*?) ?"',r'«\1»',h)).strip(' :')
S=re.split(r'^### \| ',s,flags=re.M)[1:];assert len(S)==4
def items(p):
    out=[]
    for x in re.split(r'^### \|\| ',p,flags=re.M)[1:]:
        h,_,b=x.partition('\n')
        if h.startswith('تفسير ما في هذه الخطبة') or (out and 'في معنى الأنصار' in out[-1][0] and h.startswith('قال عليه السلام')): out[-1][1]+='\n# '+h+'\n'+b; continue
        out.append([h,b])
    return out
MK=r'\d*[\d ]*- ?\(?((?:ومن كتاب له عليه السلام|وقال عليه السلام)(?: إليه أيضا\)| إلى عبد الله بن العباس\)| \([^)]*\))?:?|و(?=العجز آفة))'
def split(L):
    out=[]
    for h,b in L:
        m=re.split(MK,b);out.append([h,m[0]])
        for t,c in zip(m[1::2],m[2::2]): out.append([t if len(t)>1 else 'وقال عليه السلام',('' if len(t)>1 else '')+c])
    return out
def cut(L,mark,h,drop=''):
    """يفصل نصًا جمعته هذه الطبعة مع ما قبله، حتى يوافق الترقيم المشهور"""
    I=[i for i,x in enumerate(L) if mark in x[1]];assert len(I)==1,(mark,I)
    a,b=L[I[0]][1].split(mark,1);L[I[0]][1]=a;L.insert(I[0]+1,[h,(mark+b).replace(drop,'',1)])
K,R,H=(split(items(p)) for p in S[1:])
cut(K,'ولما قتل الخوارج فقيل','وقال عليه السلام')
cut(K,'(وقال عليه السلام فيهم)','وقال عليه السلام فيهم','(وقال عليه السلام فيهم)')
cut(K,'فقدموا','ومن كلام له عليه السلام') if sum('فقدموا' in x[1] for x in K)==1 else cut(K,'فقدموا \n# الدارع','ومن كلام له عليه السلام')
D='hikma/nahj';os.makedirs(D,exist_ok=True);n=[]
pre=S[0].split('\n',1);intro=[p.split('\n',1)[0] for p in S[1:]]
for k,L in zip('mkrh',([['مقدمة الشريف الرضي',pre[1]]],K,R,H)):
    for x in L:
        if re.search(r'عليه$',x[0].strip()): x[0]+=' السلام';x[1]=re.sub(r'^\s*# *السلام','# ',x[1])
    for x in L: # عنوان التصق به أول النص
        m=re.match(r'\s*(.*\) ?:) *([^:]{8,})$',x[0].strip())
        if m: x[0]=m[1];x[1]='# '+m[2]+'\n'+x[1]
        m=re.match(r'\s*(\([^()]*\)) *([^( ].*)$',x[0].strip())
        if m and not re.search(r': *$',m[2]) and len(m[2])>12: x[0]=m[1];x[1]='# '+m[2]+'\n'+x[1]
    O=[[head(h),text(b)] for h,b in L]
    for h,b in O:
        assert h and b,(k,h,b); t=h+' '.join(b); assert not re.search(r'[A-Za-z0-9#~%*]',t),(k,h,re.findall(r'.{0,30}[A-Za-z0-9#~%*].{0,20}',t)[:3])
    json.dump(O,open(f'{D}/{k}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));n.append(len(O))
print(n);assert n[1:3]==[241,79]
