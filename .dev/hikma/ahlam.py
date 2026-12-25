#!/usr/bin/env python3
"""يبني hikma/ahlam من OpenITI: python3 -I .dev/hikma/ahlam.py <مجلد openiti>
المتن كما هو؛ يُزال ترقيم المدوّنة وعلامات الصفحات فقط، وتُقسم الفقرات الطويلة عند «من رأى» ليسهل البحث."""
import sys,re,json,glob,os
D='hikma/ahlam';os.makedirs(D,exist_ok=True)
one=lambda t:re.sub(r'\s+',' ',t).strip()
CUT=re.compile(r' (?=\(?(?:و|ف)?من\)? \(?رأى)|(?<=[.]) ')
SOFT=re.compile(r' (?=\(?(?:فإن|وإن|ومن|فمن|وقيل|وقال|قال)\b)')
def units(t):
    """لا يُقطع داخل آية، ولا تقل القطعة عن 12 كلمة"""
    out=[]
    def add(ps,mn):
        for p in ps:
            if out and (len(out[-1].split())<mn or out[-1].count('{')>out[-1].count('}')): out[-1]+=' '+p
            else: out.append(p)
    add(CUT.split(t),12); U=out; out=[]; R=[]
    for u in U:
        if len(u.split())<=90: R.append(u); continue
        out=[]; add(SOFT.split(u),45); R+=out
    assert ' '.join(R)==t
    return R
# أخطاء إدخال في ألفاظ الآيات، صُحّحت على المصحف (نسخة تنزيل)
FIX={'sirin':[('إن الله يحب كل مختال فخور','إن الله لا يحب كل مختال فخور'),('خلقا ممن يكبر','خلقا مما يكبر'),('وما أنفقتم من سئ','وما أنفقتم من شيء'),('رب إني أنزلت إلى من خير فقير','رب إني لما أنزلت إلي من خير فقير'),('ما هذا الرسول يأكل','مال هذا الرسول يأكل'),('إن أصحاب الجنة في شغل','إن أصحاب الجنة اليوم في شغل'),('{يلقون السمع وهم أكثرهم كاذبون)','{يلقون السمع وأكثرهم كاذبون}')],
 'shahin':[('فتجهد به','فتهجد به'),('وأنه أضحك وأبكى','وأنه هو أضحك وأبكى'),('فلم يزدهم إلا فرارا','فلم يزدهم دعائي إلا فرارا'),('قال ربي نجني من','قال رب نجني من'),('ووأتممناها','وأتممناها'),('أو إطعام ستين مسكينا','فإطعام ستين مسكينا'),('كل واحدة منهما مائة','كل واحد منهما مائة')]}
def build(key,path,lead):
    s=open(glob.glob(path)[0],encoding='utf8').read().split('#META#Header#End#')[1]
    s=re.sub(r' ?\bms\d+','',s)
    s=re.sub(r'\n# PageV\d+P\d+[ \t]*\n(?=~~|# )',lambda m:'\n@@',s) # النص متصل عبر الصفحتين
    s=re.sub(r'\n@@(?:~~|# )?',' ',s); s=re.sub(r'#? ?PageV\d+P\d+','',s).replace('\n~~',' ')
    s=re.sub(r'^(### .*)\[(.*)\]',r'\1\2',s,flags=re.M).replace('\n# [متن\n# الكتاب\n','\n') # عناوين المدوّنة
    s=re.sub(r' ?\[[^\]]*\]| ?؟؟+','',s) # ملاحظات من أدخل الكتاب، وليست من المتن
    s=re.sub(r'^# +-+ ?(?=\S)','# ',s,flags=re.M)
    for a,b in FIX[key]:
        a=r'[ \n~]+'.join(map(re.escape,a.split())); s,n=re.subn(a,b,s); assert n,a
    O=[[lead,1,[]]]; words=0
    for l in s.split('\n'):
        if l.startswith(' ') and l.strip(): l='#'+l # أول فقرة بعد علامة الصفحة
        h=re.match(r'### (\||\$)+ ?(.*)',l)
        if h:
            t=one(re.sub(r'^[\d\- ]+','',h[2])); t=one(re.sub(r'[()\[\]]','',t)); lv=1 if h[1]=='|' else 2
            if not O[-1][2] and re.match(r'(الباب|باب|فصل|في|ذكر)',t) and O[-1][1]==lv==1 and O[-1][0].startswith('الباب'): O[-1][0]+=': '+t
            else: O.append([t,lv,[]])
        elif l.strip():
            assert l.startswith('#'),l[:80]
            t=one(l[1:].lstrip('#'))
            if t: O[-1][2]+=units(t)
    if not O[0][2]: O.pop(0)
    for t,lv,P in O:
        x=t+' '.join(P); assert not re.search(r'[A-Za-z0-9#~@%*|$\[\]]|؟؟',x),(t,re.findall(r'.{0,30}[A-Za-z0-9#~@%*|$].{0,20}',x)[:4])
        words+=len(x.split())
    json.dump(O,open(f'{D}/{key}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    L=[len(p.split()) for o in O for p in o[2]]
    print(key,len(O),'فصل',len(L),'فقرة',words,'كلمة، أطول فقرة',max(L),'فارغة:',[o[0] for o in O if not o[2]][:5])
R=sys.argv[1]
build('sirin',R+'/0125ah/data/0110IbnSirin/*/*Shamela*-ara1','مقدمة الكتاب')
build('shahin',R+'/0875ah/data/0873IbnShahinZahiri/*/*Shamela*-ara1','مقدمة المؤلف')
