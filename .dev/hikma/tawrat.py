"""التوراة والإنجيل: python3 -I .dev/hikma/tawrat.py <مجلد arb-vd_usfm مفكوكًا> ← hikma/tawrat/<CODE>.json
المصدر https://ebible.org/Scriptures/arb-vd_usfm.zip (ترجمة فان دايك ١٨٦٥، ملك عام). النص كما هو بلا تغيير.
كل أصحاح قائمة: "#..." عنوان، وغيره آية بترتيبها."""
import sys,re,json,glob,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../hikma/tawrat');os.makedirs(OUT,exist_ok=True)
for k,want in dict(GEN=50,EXO=40,LEV=27,NUM=36,DEU=34,MAT=28,MRK=16,LUK=24,JHN=21).items():
    C=[];s=open(glob.glob(f'{sys.argv[1]}/*-{k}arb-vd.usfm')[0],encoding='utf-8-sig').read();tot=0
    for l in s.splitlines():
        l=l.strip()
        if not l: continue
        m=re.match(r'\\(\w+) ?(.*)',l);t,x=(m[1],m[2].strip()) if m else ('',l)
        assert '\\' not in x,(k,l)
        if t=='c': C.append([]);n=0;assert int(x)==len(C)
        elif t=='s1': C[-1].append('#'+x)
        elif t=='v': a,x=x.split(' ',1);n+=1;assert int(a)==n,(k,len(C),a);C[-1].append(x);tot+=1
        elif t in('p','nb') and x: assert n;C[-1][-1]+=' '+x  # سطر جديد داخل الآية نفسها
        elif t in('p','nb','id','h','toc1','toc2','toc3','mt1','cl'): pass
        else: assert 0,(k,l)
    assert len(C)==want;assert tot==len(re.findall(r'\\v ',s))
    json.dump(C,open(f'{OUT}/{k}.json','w'),ensure_ascii=False,separators=(',',':'));print(k,len(C),tot)
