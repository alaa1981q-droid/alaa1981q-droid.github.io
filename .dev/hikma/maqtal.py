#!/usr/bin/env python3
"""المقتل يوم عاشوراء ومقتل الأربعين: يجمعهما من كتب المكتبة نفسها بحسب maqtal.txt، ويستعمله ilm.py.
🛑 النص حرفي من مصدره: كل موضع لا يوجد كما هو يوقف البناء. عناوين المشاهد وحدها وضعها الموقع. للمراجعة: python3 -I .dev/hikma/maqtal.py
السطر: كتاب:قسم:فقرات | من | إلى. و«+» يصل فقرتين قطعتهما الصفحة، و«~» شعر، شطراه بينهما «/»."""
import json,re,os,sys
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../hikma/');AR=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩');c={}
NAME={'luhuf':'اللهوف على قتلى الطفوف','bihar':'بحار الأنوار','mazar':'المزار الكبير'}
def J(p):
    if p not in c: c[p]=json.load(open(H+p,encoding='utf8'))
    return c[p]
SAY=re.compile(r'(?:^|\s)(?:[وف]?(?:يقول|تقول|قال|قالت|أقول)|كما قيل فيهم|ولا مستعظم|بأبيات ابن الزبعرى)$')
nr=lambda s:' '.join(re.sub(r'[^\u0621-\u064A]+',' ',s).split())
def tidy(k,t):
    t=' '.join(re.sub(r'@HAD\d*@?:?','',t).split())
    if k=='luhuf': # اختصارات الطبعة الرقمية: ع، ص
        t=re.sub(r'\{?R~\{? ?R','',t);t=re.sub(r'\[(\S+)\]|\[(\S+)(?![^\[]*\])',' ',t)
        t=re.sub(r'(?<=فاطمة) ع(?=[ :.،-]|$)',' عليها السلام',t);t=re.sub(r'(زينب بنت علي|أم كلثوم بنت علي) ع(?=[ :.،-]|$)',r'\1 عليهما السلام',t);t=re.sub(r'(?<=\S) ع(?=[ :.،-]|$)',' عليه السلام',t)
        t=re.sub(r'((?:رسول الله|النبي|محمد|محمدا|برسولك|رسوله|جدي|جدهن|الرسول)) ص(?=[ :.،-]|$)',r'\1 صلى الله عليه وآله',t);t=re.sub(r'(?<=\S) ص(?=[ :.،-]|$)',' صلوات الله عليه',t)
        t=re.sub(r'\s*-+\s*$','',t);t=re.sub(r'^\s*-+\s*','',t);t=re.sub(r'\s*-+\s+','، ',t)
    else: t=t.replace('"','').replace('{','').replace('}','')
    t=re.sub(r'(?<= )([وف]) (?=[\u0621-\u064A])',r'\1',' '.join(t.split())) # واو أو فاء انفصلت عن كلمتها
    return re.sub(r' ([،.؛:؟!])',r'\1',t)
def para(ref):
    k,u,ps=ref.split(':');d='ilm/' if os.path.exists(f'{H}ilm/{k}.json') else 'hadith/';x=J(f'{d}{k}.json')[int(u)];pg=x[3];L=[]
    for t in J(f'{d}{k}/{x[4]}.json')[x[5]]:
        if isinstance(t,int): pg=t
        else: L.append((tidy(k,t),pg))
    a,*b=re.split('-',ps);W=[int(i) for i in ps.split('+')] if not b else list(range(int(a),int(b[0])+1))
    return k,x[2],[L[i][1] for i in W],' '.join(L[i][0] for i in W)
def books():
    R={};S=None
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'maqtal.txt'),encoding='utf8').read().split('\n'):
        l=l.strip()
        if not l: continue
        if l[0]=='@': B=R[l[2:]]=[];continue
        if l[0]=='#': S=[l[2:],[],{}];B.append(S);continue
        v=l[0]=='~';ref,*r=[x.strip() for x in l.lstrip('~ ').split('|')];k,vol,P,t=para(ref)
        if v:
            V=[[y.strip() for y in b.split('/')] for b in r[0].split('؛')]
            for b in V: assert len(b)==2 and f' {nr(" ".join(b))} ' in f' {nr(t)} ',(ref,b)
            S[1]+=[' … '.join(b) for b in V]
        else:
            if r: assert t.count(r[0])==1,(ref,'من',r[0],t[:300]);t=t[t.index(r[0]):]
            if len(r)>1: assert t.count(r[1])>=1,(ref,'إلى',r[1]);t=t[:t.index(r[1])+len(r[1])]
            t=t.strip(' :،');S[1].append(t if t[-1] in '.؟!' else t+(':' if SAY.search(t) else '.'))
        S[2].setdefault((k,vol),[]).extend(P)
    return R
def src(k): # بالصيغة التي يقرؤها hadith.py. وآخر كل مشهد سطر مصدره
    o=[]
    for t,P,s in books()[k]:
        o+=['### | '+t]+['# '+p for p in P]
        w=[NAME[b]+(f'، ج {v}' if b=='bihar' else '')+'، ص '+(str(min(p)) if min(p)==max(p) else f'{min(p)} إلى {max(p)}') for (b,v),p in s.items()]
        o.append('# المصدر: '+('؛ '.join(w)).translate(AR)+'.')
    return '\n'.join(o)
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf8')
    for k in books(): s=src(k);print(k,'مشاهد',s.count('###'),'كلمات',len(s.split()));print(s)
