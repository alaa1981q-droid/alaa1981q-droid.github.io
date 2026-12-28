#!/usr/bin/env python3
"""المجلس الجاهز: يبني hikma/majlis20.json من majalis20.txt. من مجلد المستودع: python3 -I .dev/hikma/majalis20.py [ملف المراجعة]
🛑 لا يُكتب هنا شعر ولا رواية: كل نص يُؤخذ حرفيًا من ملفات المكتبة مع مصدره، وأي اختلاف يوقف البناء."""
import json,re,sys,os
sys.stdout.reconfigure(encoding="utf8");H='hikma/';AR=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩');c={}
def J(p):
    if p not in c: c[p]=json.load(open(H+p,encoding='utf8'))
    return c[p]
BK=dict(re.findall(r'\["(\w+)", "([^"]+)"',open(H+'hadith.js',encoding='utf8').read()))
nr=lambda s:re.sub(r'[^\u0621-\u064A]+',' ',re.sub('[\u064B-\u0652\u0670\u0640]','',s)).strip()
def tidy(k,t):
    t=re.sub(r'@HAD\d*@?:?','',t)
    t=re.sub(r'\s+',' ',t).strip()
    if k=='luhuf': # اختصارات الطبعة الرقمية
        t=re.sub(r'\[(\S+)(?![^\[]*\])',' ',t)
        t=re.sub(r'(?<=فاطمة) ع(?=[ :.،-]|$)',' عليها السلام',t);t=re.sub(r'(?<=\S) ع(?=[ :.،-]|$)',' عليه السلام',t)
        t=re.sub(r'((?:رسول الله|النبي|محمد|محمدا|برسولك|رسوله|جدي)) ص(?=[ :.،-]|$)',r'\1 صلى الله عليه وآله',t);t=re.sub(r'(?<=\S) ص(?=[ :.،-]|$)',' صلوات الله عليه',t)
        t=re.sub(r'\s*-+\s*$',':',t);t=re.sub(r'\s*-+\s+','، ',t)
    if k=='sira': t=re.sub(r'\d+: ?\d+ \.\.\. ?','',t)
    t=re.sub(r'\s+',' ',t).strip();return re.sub(r'^\(?\d+\)?(?: -)? (?=\S)','',t)
def paras(ref):
    k,u,ps=ref.split(':');u=int(u);d='ilm/' if os.path.exists(f'{H}ilm/{k}.json') else 'hadith/'
    I=J(f'{d}{k}.json');x=I[u];pg=x[3];n=-1;L=[]
    for t in J(f'{d}{k}/{x[4]}.json')[x[5]]:
        if isinstance(t,int): pg=t
        else: n+=1;L.append((t,pg))
    W=[i for p in ps.split(',') for i in range(int(p.split('-')[0]),int(p.split('-')[-1])+1)];assert W[-1]<len(L),ref
    a=u
    while a and not I[a][0]: a-=1
    q=u
    while q and I[q][0]!=1: q-=1
    pg=L[W[0]][1];s='، '.join(y for y in[BK[k],'' if q==u or k=='bihar' or I[q][1]==I[a][1] else I[q][1],I[a][1],(f'ج {x[2]} ' if x[2] else '')+f'ص {pg}' if pg else ''] if y)
    s=re.sub(r'[{}@]|HAD\d*','',s).translate(AR);return [tidy(k,L[i][0]) for i in W],s[:290],f'#h-{k}-{u}-{W[0]}'
def qurtubi(w): # أبيات وقصة على آية برّ الوالدين
    P=[p for p in J('quran/qurtubi/17-1.json') if any('غذوتك' in nr(t) for t in p)];assert len(P)==1;P=P[0]
    a=next(i for i,t in enumerate(P) if 'غذوتك' in nr(t));b=next(i for i in range(a,len(P)) if 'فحينئذ' in nr(P[i]))
    B=[re.sub(r'\s+',' ',t).strip() for t in P[a:b]];V=[B[i:i+2] for i in range(0,len(B),2)];s='الجامع لأحكام القرآن، القرطبي، سورة الإسراء، الآية ٢٣';h='#ts-qurtubi-17-23'
    if w=='غذوتك': return V,s,h
    return ' '.join([P[a-1].strip(' "')]+['\n'+'\n'.join(' … '.join(v) for v in V)+'\n']+[P[b].strip(' "')]),s,h
def bayt(ref,typed):
    if ref.startswith('qurtubi'): return qurtubi(ref.split(':')[2])
    P,s,h=paras(ref)
    if typed:
        V=[[y.strip() for y in b.split('/')] for b in typed.split('؛')];src=' '+nr(' '.join(P))+' '
        for v in V: assert len(v)==2 and f' {nr(" ".join(v))} ' in src,(ref,v)
        return V,s,h
    V=[]
    for t in P:
        v=[y.strip(' .') for y in re.split(r'…|\.\.\.',t)];assert len(v)==2 or 'وإنما الأمر إلى الجليل' in t or ref.startswith('nassar') and len(t.split())<8,(ref,t)
        if len(v)==1: V.append(v);continue # شطر مفرد في الأرجوزة
        CUT={'مسطور':1,'ركوبه':1}
        for w in CUT:
            m=re.match(rf'(.*?\b{w})\s+\S',v[1])
            if m: v[1]=m[1] # الطبعة الرقمية وصلت به نثرًا بعده
        assert len(v[1].split())<9,(ref,v);V.append(v)
    return V,s,h
def nass(ref,a,b):
    if ref.startswith('qurtubi'): return qurtubi('قصة')
    P,s,h=paras(ref);t='';was=0
    for p in P: # بيت الشعر داخل القصة على سطر وحده
        v=bool(re.search(r' (…|\.\.\.) ',p)) and len(p.split())<16;t+=('\n' if v or was else ' ')+(re.sub(r'\s*(…|\.\.\.)\s*',' … ',p) if v else p);was=v
    t=re.sub(r'[ ]+',' ',t).strip()
    if a: assert t.count(a)==1,(ref,a);t=t[t.index(a):]
    if b: assert t.count(b)>=1,(ref,b);t=t[:t.index(b)+len(b)]
    return t,s,h
# لفظ يدل على الموضوع في الآيات التي ليست في قائمته، ليُقترح على الخطيب (كرسم المصحف بلا حركات ولا ألف خنجرية). ما يلتبس لا يُكتب هنا
W={'اليتيم':'يتيم|اليتمي','برّ الوالدين':'بالولدين|بولديه|ولولدي','الصبر':'(^| |و|ف)(اصبر|صبرو|الصبر|بالصبر|الصبرين|يصبر|صبرا )','الشكر':'اشكرو|تشكرون|يشكر|الشكرين|شكور','الجهاد والشهادة':'جهدو|قتلو في سبيل|يقتلون في سبيل|قتلو في سبيل','الصدقة والإنفاق':'(انفقو|ينفقون|تنفقو)(?!.*المهجرت)|الصدقت|المتصدق','التوبة':'(^| |و|ف)(توبو|تابو|يتوبون|استغفرو|يستغفرون)|التوبه','الصلاة':'الصلوه|صلاتهم|صلوتهم','الوفاء والأمانة':'(ب|^| )(العهد|عهدهم|العقود|الامنت|امنتهم)|بعهد','العفو والصفح':'واصفح|فاصفح|وليصفحو|تصفحو','الرزق والتوكل':'توكل|يرزق|الرزق|رزقها','الدعاء':'ادعوني|ادعو ربكم','الموت':'(^| )(الموت|بالموت) |ذائقه الموت|سكره الموت','الدنيا والزهد':'الحيوه الدنيا','التقوى':'اتقو ا?لله|اتقو ربكم|المتقين|التقوي','الظلم':'الظلمين|الظلمون|ظلمو','أهل البيت':'اهل البيت'}
F={x[0]:x for x in J('fahm.json')};Q=J('quran/q.json')['s'];T=[]
for l in open('.dev/hikma/majalis20.txt',encoding='utf8'):
    l=l.strip()
    if not l or l.startswith('# '): continue
    if l.startswith('## '):
        t,f,v=[x.strip() for x in l[3:].split('|')];f=[x for x in f.split('/') if x];v=[list(map(int,x.split(':'))) for x in v.split()]
        for x in f: assert x in F,x
        for s,a in v: assert a<=len(Q[s-1]['a']),(s,a)
        assert len({tuple(x) for x in v})==len(v),t
        T.append({'t':t,'f':f,'w':W.get(t,''),'v':v,'b':[],'q':[],'m':[]});continue
    k,r=l[0],[x.strip() for x in l[2:].split('|')]
    if k=='ش':
        V,s,h=bayt(r[1],r[2] if len(r)>2 else '');T[-1]['b'].append([r[0],'\n'.join(' … '.join(v) for v in V),s,h])
    else: T[-1][{'ق':'q','م':'m'}[k]].append([r[0],*nass(r[1],*(r[2:]+['',''])[:2])])
# النعي: لكل معصوم وشهيد، من nai20.txt
NAI=[]
for l in open('.dev/hikma/nai20.txt',encoding='utf8'):
    l=l.strip()
    if l.startswith('## '): t,w=[x.strip() for x in l[3:].rsplit('|',1)] if l.count('|')==1 else [x.strip() for x in l[3:].split('|',1)];NAI.append({'t':t,'w':w,'n':[]})
    elif l.startswith('ش '):
        r=[x.strip() for x in l[2:].split('|')];V,s,h=bayt(r[1],r[2] if len(r)>2 else '');s=re.sub('^(بحار الأنوار)،.*?(، ج [٠-٩]+ ص [٠-٩]+)$',r'\1\2',s);NAI[-1]['n'].append([r[0],'\n'.join(' … '.join(v) for v in V),s,h])
assert len(NAI)==21 and all(x['n'] for x in NAI)
json.dump(NAI,open(H+'nai.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,separators=(',',':'))
print('النعي:',len(NAI),'اسمًا،',sum(len(x['n']) for x in NAI),'قطعة،',sum(x[1].count('\n')+1 for y in NAI for x in y['n']),'بيتًا')
assert len(T)==21 and set(W)<={x['t'] for x in T}
# الترتيب هنا هو ترتيب الاقتراح: الأخص قبل الأعم
for x in T: x['w']=[list(W).index(x['t']),x['w']] if x['w'] else 0
json.dump(T,open(H+'majlis20.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,separators=(',',':'))
print(len(T)-1,'موضوعًا،',sum(len(x['v']) for x in T),'آية،',sum(len(x['b']) for x in T),'قطعة شعر،',sum(len(x['q']) for x in T),'قصة،',sum(len(x['m']) for x in T),'مصيبة،',os.path.getsize(H+'majlis20.json')//1024,'KB')
