"""العقيدة وعلوم القرآن والرجال والشعر من OpenITI، يستدعيه ilm.py. المتن وحده: تُحذف مقدمات المحققين وخواتيمهم وأرقام حواشيهم، ولا يُغيّر لفظ.
كل كتاب: src(k,O) ← نص موحّد (### | عنوان، # فقرة) يقرأه hadith.parse."""
import re,glob
F={'ictiqadat':'0381IbnBabawayhSaduq.Ictiqadat.Shia001135','tashih':'0413ShaykhMufid.TashihIctiqadat.Shia001310','kashf':'0726CallamaHilli.KashfMurad.Shia004016',
'tahawi':'0321Tahawi.MatnCaqida.JK000126','lumcat':'0620IbnQudamaMaqdisi.LumcatIctiqad.Shamela0030855',
'asbab':'0468IbnAhmadWahidiNaysaburi.AsbabNuzul.Shamela0011314','itqan':'0911Suyuti.Itqan.Shamela0011728','haqaiq':'0406SharifRadi.HaqaiqTawil.Shia002340',
'najashi':'0450Najashi.Rijal.Shia002931','fihrist':'0460ShaykhTusi.Fihrist.Shia002934','taqrib':'0852IbnHajarCasqalani.TaqribTahdhib.Shamela0008609',
'mutanabbi':'0449AbuCalaMacarri.MucjizAhmad.Shamela0000753','radi':'0406SharifRadi.Diwan.Masaha003399Vols'}
PG=r'PageV\d+P\d+';one=lambda t:re.sub(r'\s+',' ',t).strip();D='[\\d\u0660-\u0669]'
def has(k,O): return any(not x.endswith('.yml') for x in glob.glob(f'{O}/*/data/*/*/{F[k]}*'))
def load(k,O):
    f=[x for x in glob.glob(f'{O}/*/data/*/*/{F[k]}*') if not x.endswith('.yml')];assert len(f)==1,(k,f)
    s=open(f[0],encoding='utf8').read().split('#META#Header#End#')[1].split('#####ENDNOTES')[0]
    s=re.sub(r'\n~~',' ',s);s=re.sub(r'<a\b[^>]*>|</?(?:a|span)\b[^>]*>:?|\bms\d+\b|NoteV\w+|\bAUTO\b|\bCHECK\b|[\u200b-\u200f\ufeff\u200d]|ـ(?=ـ)','',s)
    return [one(l) for l in s.split('\n') if l.strip()]
def notes(t): # أرقام الحواشي: (٣) و(1 و 2) و(*) و﴿١﴾، والرقم الملتصق بآخر الكلمة
    t=re.sub(rf'\((?:{D}{{1,3}}|\*)?(?: ?[و،,] ?{D}{{1,3}})*\)|﴿{D}{{1,3}}﴾|\[{D}{{1,3}}\]|\[\s*\]','',t)
    return one(re.sub(r' ([،؛:؟.])(?=\s|$)',r'\1',t))
def verse(t): return t.replace('﴿ ','{').replace('﴿','{').replace(' ﴾','}').replace('﴾','}')
h=lambda l,t:'### '+'|'*l+' '+one(t)
head=lambda t:re.sub(r'^\s*\(?\s*'+D+r'*\s*\)?\s*','',re.sub(PG,'',t)).strip(' .:،-()[]*')
def src(k,O):
    L=load(k,O);o=[]
    A=lambda *x:o.extend(x)
    def body(t): # سطر عادي، ومعه علامة صفحته
        t=notes(t.lstrip('#'));
        if t: A('# '+t)
    if k=='ictiqadat':
        A(h(1,'خطبة الكتاب'))
        for l in L:
            if l.startswith('###'):
                t=notes(head(notes(l.lstrip('#| '))));
                if t: A(h(1,re.sub(r'^\(?باب ','باب ',t)))
            else: body(verse(l))
    elif k=='tashih': # يبدأ المتن بعد مقدمتي المحقق والشهرستاني، وينتهي قبل فهارس المحقق
        a=next(i for i,l in enumerate(L) if l.startswith('# معنى كشف الساق'));z=next(i for i,l in enumerate(L) if '[تمت وبالخير ختمت' in l)
        for l in L[a:z]:
            t=notes(l[2:]);m=re.match(r'(?:\[([^\]]{4,60})\] )?(?:فصل: )?((?:في|فيما|معنى) .{3,90}?) ?(?:\(\*\) ?)?(?=قال (?:الشيخ )?(?:أبو|محمد))',t) or re.match(r'\[([^\]]{4,60})\]()(?= قال| فصل)',t)
            if m and not re.match('في ذلك|في هذا',m[2] or ''): A(h(1,(m[2] or m[1]).replace('[','').replace(']','')));t=t[m.end():]
            body(verse(t))
    elif k=='kashf': # «قال» نص تجريد الاعتقاد للطوسي، و«أقول» شرح العلامة
        a=next(i for i,l in enumerate(L) if 'الحمد لله القاهر سلطانه' in l);A(h(1,'خطبة الشارح'))
        for l in L[a:]:
            t=notes(l.lstrip('# '));m=re.match(r'((?:المقصد|الفصل) \S+(?: في .{3,60}?)?)(?= وفيه| قال:| وهي | ويشتمل| وتشترك| وتنحصر| أما |$| PageV)(.*)',t)
            if m and len(m[1].split())>2 or re.match('(?:المقصد|الفصل) ',t):
                m=m or re.match(r'((?:\S+ ){2,9}\S+)(.*)',t);A(h(1 if t[2]=='م' else 2,m[1]));t=m[2].strip()
                if t: body(verse(t))
                continue
            m=re.match(r'(المسألة \S+(?: (?:عشرة|والعشرون|والثلاثون|والأربعون|عشر))?)(?: (في .{3,130}?))?(?= قال:| إعلم| وقد | واعلم| وأعلم| أقول:|$| PageV)',t)
            if m: A(h(2,m[1]+(' '+m[2] if m[2] else '')));t=t[m.end():].strip(' :')
            elif re.match(r'المسألة \S+ ',t): w=t.split();A(h(2,' '.join(w[:13])+'…'))
            if t: body(verse(t))
    elif k=='tahawi':
        A(h(1,'متن العقيدة الطحاوية'))
        for l in L: body(re.sub(r'^# \$ ','# ',re.sub(r'^# (\d+) ',r'# \1 - ',l)))
    elif k=='lumcat':
        for l in L:
            if l=='# لمعة الاعتقاد': continue
            if l.startswith('###'): A(h(1,l.lstrip('#| ')))
            else: body(l)
    elif k=='asbab':
        for l in L:
            if l.startswith('###'): t=l.lstrip('#| .');t and A(h(1,t));continue
            t=notes(re.sub(rf'^# \({D}+\) - ','',l).lstrip('# '));m=re.match(r'(?:وقوله|قوله)(?: - عز وجل -| تعالى| عز وجل)?:? ?(\{[^}]{3,}\})',t)
            if m: A(h(2,m[1] if len(m[1].split())<16 else ' '.join(m[1].split()[:14])+' …}'))
            body(t)
    elif k=='itqan':
        n=''
        for l in L:
            if l.startswith('###'):
                t=l.lstrip('#| ')
                if re.fullmatch(r'\d+-',t): n=t[:-1]+' - ';continue
                if t.startswith('المجلد') or t=='مقدمة': continue
                A(h(1,t))
            elif re.fullmatch('# '+PG,l): A(l)
            elif re.fullmatch(r'# (?:فصل|فائدة|قاعدة|تنبيه|فرع|مسألة|خاتمة|تنبيهات|فوائد|قواعد)\.?:?',l): A('# '+l[2:].rstrip('.: ')+':')
            else: body('# '+n+l[2:]);n=''
    elif k=='haqaiq': # عناوين المسائل يتبعها فهرس وضعه الناشر لكل مسألة، يُحذف
        for l in L:
            t=notes(l.lstrip('# '))
            b=re.match('.{0,45}السورة التي يذكر فيها (آل عمران|النساء) ?(?=1 - مسألة)',t)
            if b: A(h(1,'السورة التي يذكر فيها '+b[1]));t=t[b.end():].strip()
            m=re.match(r'(\d+) - مسألة ?(?:[(\[](.{4,70}?)[)\]](?=\s)|(.{6,70}?)(?= الجواب| كيف))',t)
            if m: A(h(2,f'المسألة {m[1]}: {m[2] or m[3]}'));A(*('# '+g for g in re.findall(PG,t)));continue
            if t.startswith('والحمد لله رب العالمين وصلى الله على سيدنا محمد النبي وآله وسلم، ويتلوه'): body('والحمد لله رب العالمين وصلى الله على سيدنا محمد النبي وآله وسلم.');break
            body(t)
    elif k in('najashi','fihrist'):
        if k=='fihrist': # «أآلهتنا» خلل رقمي حلّ محل حرف السين في آخر الكلمة
            L=[l.replace('أآلهتنا','س') for l in L]
            a=next(i for i,l in enumerate(L) if 'الحمد لله ولي الحمد' in l);L=['### | خطبة الكتاب']+L[a:]
        for l in L:
            if l.startswith('### $'):
                t=l[6:];t=re.sub(r'^\[(\d+)\] *\d+ *- ',r'\1 - ',t);l='# '+t
            if l.startswith('###'):
                t=head(l.lstrip('#| '))
                if t: A(h(len(re.match(r'### (\|+)',l)[1]),t))
                continue
            if l.startswith('Page'): l='# '+l
            if k=='fihrist': l=re.sub(r'(?<=[\u0621-\u064A"»)]) \d{1,2}(?=\s*[.،:؛]|\s+[\u0621-\u064A(]|$)','',l)
            body(l)
    elif k=='taqrib':
        A(h(1,'من مقدمة المؤلف'));n='';st=0;big=''
        for l in L:
            if l.startswith('###'):
                t=l.lstrip('#| ')
                if re.fullmatch(r'\d+ ?-',t): n=t.rstrip(' -')+' - ';continue
                t=t.strip(' []')
                if not re.search('[\u0621-\u064A]{2}',t) or t=='حرف': continue
                l=1 if re.match('باب (?:الكنى|من نسب|المبهمات|النساء|الألقاب|في)',t) else 2 if big else 1
                if l==1 and re.match('باب (?:الكنى|من نسب)',t): big=t
                if re.match('ذكر ',t): l=2
                A(h(l,re.sub(' ?-وبسطام',' وبسطام',t).rstrip('- ')));continue
            t=one(re.sub(PG,'',l[2:] if l.startswith('# ') else l)) # صفحات النسخة ناقصة، فلا تُعرض
            if t=='تقريب التهذيب' or not t: continue
            A('# '+n+one(re.sub(r'\[\s*\]','',t)));n=''
    elif k=='mutanabbi': # «معجز أحمد»، وتُترك زيادات المحقق في آخره، وقصيدة هجاء واحدة ألفاظها نابية
        z=next(i for i,l in enumerate(L) if 'زيادات من شعر المتنبي' in l);L=L[:z];a=next(i for i,l in enumerate(L) if 'ربابة ربة البيت' in l)
        while not re.match(r'# (?:وقال|وجعل|وكان|قال)',L[a]) or 'ضبة' not in ' '.join(L[a:a+12]): a-=1
        b=next(i for i,l in enumerate(L) if 'ما أنصف القوم ضبه' in l);b=next(i for i in range(b+5,len(L)) if HQ(L,i));cutpg=[g for l in L[a:b] for g in re.findall(PG,l)]
        L=L[:a]+['# '+g for g in cutpg]+L[b:]
        for i,l in enumerate(L):
            if l.startswith('###'):
                t=l.lstrip('#| .')
                if re.search('[\u0621-\u064A]{3}',t) and not t.startswith('الجزء'): A(h(1,t))
                continue
            t=l.lstrip('# ')
            if HQ(L,i): w=one(re.sub(PG,'',t)).strip(' :.');A(h(2,w if len(w.split())<22 else ' '.join(w.split()[:20])+'…'));A(*('# '+g for g in re.findall(PG,t)));A('# '+t) if len(w.split())>=22 else 0;continue
            A('# '+t.replace(' ... ',' … '))
    elif k=='radi': # العناوين مطالع القصائد، لا العناوين التي وضعها الناشر. ويُترك شرحه ومقدمته وفهرسه
        new=0;st=0
        for i,l in enumerate(L):
            m=re.match(r'### \|+ (قافية .*)',l)
            if m and not any(' # ' in x for x in L[i+1:i+12]): continue
            if m: st=1;A(h(1,m[1]));continue
            if l.startswith('###'): new=1;continue
            if not st: continue
            if l.startswith('Page'): A('# '+l);continue
            t=notes(l[2:])
            if ' # ' in ' '+t+' ' and '\\' not in t:
                a,b=(x.strip(' ،') for x in (t.split('#')+[''])[:2]) if t.count('#')==1 else (t,'')
                if new: A(h(2,one(re.sub(PG,'',a)).strip(' ،.:؟!')));new=0
                A('# '+a+' … '+b)
            else: A(*('# '+g for g in re.findall(PG,t)))
    o=cut(k,o)
    R=[] # الفقرة المقطوعة بين صفحتين تُوصل
    for x in o:
        p=R[-1] if R else '#'
        if not x.startswith('###') and not p.startswith('###') and R and k not in('radi','taqrib','tahawi'):
            b=re.sub(rf'(?:\s*{PG})+$','',p)
            if re.fullmatch('# '+PG,x) or (b!=p and '…' not in p[-90:]+x[:120] and not re.search(r'[.:؟!»"}]$',b) and not re.match(r'# \d+ - ',x)): R[-1]+=' '+x[2:];continue
        R.append(x)
    return '\n'.join(R)
def cut(k,o): # مواضع تُركت بقرار الشيخ (2027-01-01): المطاعن والتكفير في كشف المراد، وتعداد الفرق في لمعة الاعتقاد
    def drop(a,end): # من السطر الذي يبدأ بـ a إلى ما قبل أول سطر يبدأ بأحد end، وتبقى علامة آخر صفحة
        i=[j for j,x in enumerate(o) if x.startswith(a)];assert len(i)==1,(a,i);i=i[0]
        z=next(j for j in range(i+1,len(o)) if o[j].startswith(end));g=re.findall(PG,' '.join(o[i:z]));o[i:z]=['# '+g[-1]] if g else []
    if k=='kashf':
        drop('### || المسألة السادسة في الأدلة الدالة على عدم إمامة','### ');drop('### || المسألة التاسعة في أحكام المخالفين','### ')
        drop('# قال: ولسبق كفر غيره',('# قال:','### '));drop('# قال: ولانتفاء سبق كفره',('# قال:','### '))
    if k=='lumcat':
        i=next(j for j,x in enumerate(o) if 'وكل متسم بغير الإسلام والسنة مبتدع' in x);a=f'{o[i]} {o[i+1][2:]}' # تمتد بين صفحتين
        b=re.sub(rf'، وكل متسم بغير الإسلام.*?({PG}).*?أعاذنا الله منها ?\.',r'. \1',a);assert b!=a;o[i:i+2]=[b]
    return o
def HQ(L,i): # سطر يقدّم قصيدة للمتنبي: يليه بيت
    l=L[i]
    if '...' in l or not l.startswith('# ') or i+1>=len(L): return False
    j=i+1
    while j<len(L) and re.fullmatch('# '+PG,L[j]): j+=1
    if j>=len(L) or ' ... ' not in L[j] or len(l)>420: return False
    t=l[2:]
    return bool(re.match(r'(?:ثم )?و?(?:قال|كتب|أنشد|دخل|ودع|أنفذ|حضر|سأل|عرض|خرج|بلغ|اجتاز|ورد|جلس|له|أهدى)\b',t) and not re.match(r'(?:ثم )?و?قال:|(?:ثم )?و?قال (?:ابن|أبو(?! الطيب)|الشيخ|غيره|آخر|قوم|بعض|الله|تعالى|الآخر|امرؤ|عبد|سيف|ال)|قال(?! أبو الطيب)|سأل |وقيل|وقالوا|ول(?:هذا|هم|ها)|له(?:ذا|م|ا)?\b|وأنشد (?:ابن|أبو(?! الطيب))|وأنشدني',t) and re.search(r'صبا|يمدح|يهجو|يرثي|يعز|ارتجال|يصف|يعاتب|يذكر|يودع|يهن|أجاب|إجاب|بديها|يعتذر|يفتخر|يشكر|يذم|يخاطب|وقد |عند |إلى |لما |وهو |فقال|أيضا|أبو الطيب|فيه|^له',t))
