#!/usr/bin/env python3
"""يبني hikma/ilm (كتب طلبة العلم ومكتبة ملا صدرا) من OpenITI: python3 -I .dev/hikma/ilm.py <مجلد openiti> [كتاب…]
المتن فقط: تُحذف مقدمات المحققين وحواشيهم وأرقامها. العناوين من النص نفسه، والعنوان الطويل يُختصر بـ… ونصه باقٍ كاملًا تحته. القراءة والفهرس من hadith.py."""
import sys,re,glob,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import hadith as H
H.D='hikma/ilm';O=sys.argv[1]
OR='(?:الأولى?|الاولى?|الثاني[ةه]?|الثالث[ةه]?|الرابع[ةه]?|الخامس[ةه]?|السادس[ةه]?|السابع[ةه]?|الثامن[ةه]?|التاسع[ةه]?|العاشر[ةه]?|الحادي[ةه]?|الحادى|الواحد[ةه]?|العشرون|\\(?\\d+\\)?)'
KT=r'كتاب (?:الأمر بالمعروف والنهي عن المنكر|(?:ال|إحياء |الأيمان )\w+(?: و(?!النظر|الكلام|العلم|البحث|الصيغة|فيه)ال\w+)*)(?: وتوابعه)?'
# المفتاح: (الملف، [(مستوى، نمط العنوان)]، نمط بداية المتن، نمط نهايته)
B={
'lumca':('0786ShahidAwwal.LumcaDimashqiyya.Shia000120',[(1,r'\(?\d*\)? ?\(?'+KT),(2,'الفصل '+OR)],0,0),
'sharaic':('0676IbnHasanMuhaqqiqHilli.SharaicIslam.Shia000057Vols',[(1,KT),(2,f'(?:الفصل|الركن|المقصد|القسم|الباب|المطلب|البحث|النظر|الطرف|المقدمة) {OR}')],0,0),
'makasib':('1281MurtadaAnsari.Makasib.Shia000376Vols',[(1,f'النوع {OR}|كتاب البيع|في الخيارات|القول في الخيار|القول في أقسام الخيار|القول في شرائط|القول في أحكام'),(2,rf'\[?المسألة\]? {OR}|\[?مسألة\]?|القول في|الكلام في|القسم {OR}')],r'# الحمد لله رب العالمين والصلاة والسلام على محمد وآله الطاهرين ولعنة',0),
'kifaya':('1329MuhammadKazimAkhundKhurasani.KifayatUsul.Shia002773',[(1,f'المقصد {OR}|أما المقدمة ففي|(?:أما )?الخاتمة|خاتمة'),(2,f'فصل|الأمر {OR}|الامر {OR}|المقام {OR}')],0,0),
'quduri':('0428AbuHusaynQuduri.Mukhtasar.Sham19Y',[],0,0),'hidaya':('0593BurhanDinFarghaniMarghinani.HidayaFiSharhBidaya.Shamela0011820',[],0,0),
'risala':('0386IbnAbiZaydQayrawani.Risala.Shamela0011373',[],0,0),'khalil':('0767KhalilIbnIshaq.MukhtasarKhalil.Shamela',[],0,0),
'shujac':('0593IbnHusaynShihabDinIsbahani.GhayaWaTaqrib.Shamela',[],0,0),'minhaj':('0676Nawawi.MinhajTalibin.Shamela0012096',[],0,0),
'cumda':('0620IbnQudamaMaqdisi.CumdatFiqh.Shamela',[],0,0),'zad':('0968IbnAhmadAbuNajaHajjawi.ZadMustaqnic.Shamela',[],0,0),
'waraqat':('0478ImamHaramaynJuwayni.Waraqat.Shamela',[],0,0),'alfiyya':('0672IbnMalik.Alfiyya.Shamela0008522',[],0,0),
'ajrum':('0723IbnAjrum.Ajrumiyya.Shamela',[],0,'# تم بحمد الله'),'qatr':('0761JamalDinIbnHisham.SharhQatrNada.Shamela0006970',[],0,'قال أبو رجاء محمد'),
'caqil':('0769IbnCaqilBahaDinMisri.SharhCalaAlfiyya.JK001328',[],0,'# | تكملة في تصريف الأفعال'), # التكملة للمحقق
'wusul':('0685NasirDinBaydawi.MatnMinhajWusul.ShamAY0037597',[],0,0),'lumac':('0476AbuIshaqShirazi.LumacFiUsulFiqh.Shamela0008536',[],'# بسم الله الرحمن الرحيم','# تم الكتاب'), # بعدها خاتمة الناشر
'tajrid':('0672NasirDinTusi.TajridMantiq.ShamAY0035935',[],0,0),
'isaghuji':('0663AthirDinAbhari.Isaghuji.Wikisource',[],0,0),'sullam':('0983Akhdari.Sullam.Wikisource',[],0,0), # من ws.py
'muzaffar':('1383Muzaffar.Mantiq.Ablibrary',[],0,0),'usul':('1383Muzaffar.UsulFiqh.Ablibrary',[],0,0),
'qawacid':('0726CallamaHilli.QawacidJaliyya.Ablibrary',[],0,0),'shawahid':('1050MullaSadra.ShawahidRububiyya.Ablibrary',[],0,0),'kasr':('1050MullaSadra.KasrAsnam.Ablibrary',[],0,0), # من ab.py
# الأدعية والزيارات
'sahifa':('0786ShahidAwwal.SahifaSajjadiyya.Zaydiyya',[],r'(?<=\n)### \| AUTO الصحيفة السجادية\s+### \|\| AUTO 1:',0), # بعد تقديم الناشر
'kafcami':('0905IbnCaliTaqiDinKafcami.Misbah.Masaha',[],0,'# ![]('),'iqbal':('0664IbnTawus.IqbalAcmal.Masaha',[],r'### \| الباب الأول فيما نذكره من فوائد شهر رمضان','### |EDITOR'),
'mazar':('0610MuhammadIbnMashhadi.Mazar.Masaha',[],r'### \| مقدمة المؤلف','# ![]('),'adhkar':('0676Nawawi.Adhkar.Shamela0001956',[],0,0),
'asfar':('1050SadrDinShirazi.HikmaMutacaliya.Shia',[(1,f'(?:المرحلة|الموقف|الباب|الفن) {OR}|المرحلة في علم|السفر الأول وهو|السفر من الخلق|السفر الثالث في|السفر الرابع في|واما المطالب|المنهج {OR}'),(2,f'فصل|الفصل {OR}')],0,'#####ENDNOTES#'),
'mabda':('1050SadrDinShirazi.MabdaWaMacad.Shia',[(1,f'(?:الفن|المقالة) {OR}'),(2,'فصل')],0,0),
'mashacir':('1050SadrDinShirazi.Mashacir.Shia',[(1,f'الفاتحة في|المنهج {OR}|المشعر الثامن في كيفية الجعل'),(2,f'المشعر {OR}|خاتمة')],0,0),
'sadratafsir':('1050SadrDinShirazi.Tafsir.Tafsir',[],0,0),
# السيرة والتاريخ، والأخلاق
'sira':('0213IbnHisham.SiraNabawiyya.Shamela0023833',[],0,'# انتهى الجزء الرابع من سيرة'),'shamail':('0279Tirmidhi.ShamailMuhammadiyya.Shamela0013037',[],0,0),
'yacqubi':('0292Yacqubi.Tarikh.JK001493',[],0,'### |PARATEXT'),'luhuf':('0664IbnTawus.LuhufFiQatlaTufuf.Masaha',[],0,'# اللهوف على قتلى الطفوف\n'),
'irshad':('0413ShaykhMufid.Irshad.Shia001294Vols',[(1,'باب'),(2,'فصل|ذكر (?!ل)')],r'الحمد لله على ما ألهم من\s+(?:~~)?معرفته','#####ENDNOTES'),
'tahdhibakh':('0421Miskawayh.TahdhibAkhlaq.Shamela0012720',[],0,0),'adab':('0450AbuHasanMawardi.AdabDunyaWaDin.Shamela0000765',[],0,0),
'makarim':('0548IbnHasanTabarsi.MakarimAkhlaq.Shia001340',[(1,f'الباب {OR}|مقدمة المؤلف'),(2,f'الفصل {OR}')],0,0),
'jamic':('1209MuhammadMahdiNaraqi.JamicSacadat.Shia004042Vols',[(1,f'(?:الباب|المقام) {OR}|بسم الله الرحمن الرحيم مقدمة'),(2,r'فصل|وصل|\(?(?:تتميم|تذنيب|تنبيه)')],0,'# هذا آخر ما كتبه المصنف')}
B.update({'nassar':('Nassariyyat',[],0,0),'anwar':('AnwarMukhtar',[],0,0),'abuhubb':('AbuHubb',[],0,0),'muthir':('MuthirAhzan',[],0,0)}) # النعي والمراثي، من nai.py
B.update({'ashura':('',[],0,0),'arbain':('',[],0,0)}) # المقتلان، من maqtal.py: يُجمعان من كتب المكتبة المنشورة نفسها
B.update({'muqarram':('1391Muqarram.MaqtalHusayn.Ablibrary',[],0,0),'khwarizmi':('0568Khwarizmi.MaqtalHusayn.Ablibrary',[],0,0)}) # من ab.py، وفقراتهما موصولة هناك
import turath
B.update({k:(turath.F[k],[],0,0) for k in turath.F}) # العقيدة وعلوم القرآن والرجال والشعر، من turath.py
B['jawshan']=('',[],0,0) # الجوشن الصغير من مفاتيح الجنان: jawshan.txt، من jawshan.py
MAQ=('muqarram','khwarizmi')
POEM=('nassar','anwar','abuhubb')
SA=('muqarram','khwarizmi','muthir','nassar','anwar','abuhubb','sira','shamail','yacqubi','luhuf','tahdhibakh','adab')
DU=('sahifa','kafcami','iqbal','mazar','adhkar')
CUT={'jamic':r'(?:[إا]?علم|قد|لما|لا ريب|لا شك|ما عرفت|إذا|كل|قال|كان|كما|ثم|من تمكن|سبب|اعلم|من عرف|لو|الظاهر|لا تظن|ينبغي|للمزاج|ولا تظن|هو|وهو|وهي|هي|إن) ','makarim':r'(?:من (?:كتاب|طب|أمالي|صحيفة|روضة|مسموعات|مجموع|جوامع)|عن|روي|روى|قال|سأل|في الحديث|سئل|كان|وهو|هذا الباب|وفيه|إن|لمولاي|برواية)[ :]'} # نهاية العنوان في نسخة بلا أسطر عناوين
VOL={1:4,2:1,3:7,4:3,5:9,6:5,7:2,8:6,9:8} # مجلدات الأسفار مبعثرة في المدوّنة، وهذا ترتيبها الصحيح
PG=r'PageV\d+P\d+';one=lambda t:re.sub(r'\s+',' ',t).strip()
def prep(k):
    n,HD,st,en=B[k];f=[x for x in glob.glob(f'{O}/*/data/*/*/{n}*') if not x.endswith('.yml')];assert len(f)==1,(k,f)
    s=open(f[0],encoding='utf8').read().split('#META#Header#End#')[1]
    if st: i=re.search(st,s).start();s=s[i:]
    if en: s=s[:s.index(en)]
    s=re.sub(r'\bms\d+\b|NoteV\w+|\bAUTO\b|\bCHECK\b|\u200d|\ufeff','',s);s=re.sub(r'\n+(?:~~|(?!#|Page|\s*\n))',' ',s)
    if k=='sira': s=re.sub(r'\n### \|\| [^\n]*','',s) # العناوين الفرعية بين الأقواس من عمل المحققين
    if k=='shamail': # [ص: ٣١] بداية الصفحة، وغيرها علامات فارغة
        s=s.replace('PageV00P000','');s=re.sub(r'\s*\n### \| \[ص: (\d+)\]\s*\n#?',lambda m:f' PageV01P{int(m[1])-1:03} ',s)
    if k=='luhuf': s=re.sub(r'@QUR@?\d*@?','',s).replace('%~%','…').replace('### ||| [المقدمة]','### | مقدمة المؤلف')
    if k=='tahdhibakh': s=re.sub(r'(### [^\n]*?)(?:&lt;/|\{|\})+',r'\1',s)
    if k=='irshad': s=re.sub(r'\n# *(?:الارشاد|الإرشاد) في معرفة حجج الله[^\n]*?(?= *PageV)','\n# ',s)
    if k in DU:
        s=re.sub(r'@(?:HAD|QUR)@?\d*@?','',s);s=re.sub(r'\n# *!\[\][^\n]*|\n# *<http[^\n]*','',s)
        s=re.sub(r'(### \|+ *)(?:\(\d+\)\.? *)?(?:فصل *\(\d+\) *|\d+ *: *|الباب *\(\d+\) *)?\[?([^\n\]]*)\]?',lambda m:m[1]+m[2],s) if k!='adhkar' else s
        if k=='iqbal': s=re.sub(r'\n# *(?:الإقبال بالأعمال الحسنة \(ط[^\n]*?|الجزء (?:الثاني|الثالث)|تأليف|السيد ابن طاووس رضى الدين[^\n]*?|جميع الحقوق محفوظة[^\n]*?|\[!\[[^\n]*?)(?= *(?:PageV|\n))','\n',s) # أغلفة المجلدات
        if k=='kafcami': s=re.sub(r'### \|\|+ (?=الفصل )','### | ',s)
        if k=='mazar': s=re.sub(r'(### \|+ )الباب *\(\d+\) *','\\1',s)
        if k=='sahifa': s=s.replace('### | AUTO الصحيفة السجادية','### | أدعية الصحيفة',1).replace('25: دعاؤه لولده عليه السلام','26: دعاؤه لجيرانه وأوليائه').replace('26: دعاؤه لجيرانه وأوليائه','25: دعاؤه لولده عليه السلام',1) # عنوان ٢٦ مكرر سهوًا في المصدر، وتصحيحه من نص الدعاء نفسه
        if k=='adhkar': s=re.sub(r'### \| *\[?(?:فصل|فرع)\]? *:? *\n','# فصل:\n',s);s=re.sub(r'(### \| *)\((.*?)\) *\n',r'\1\2\n',s)
    if k=='caqil': # عناوينه «# |»، وأبيات الألفية «( شطر % شطر )»
        s=re.sub(r'\n# \| (?:شرح ابن عقيل الجزء الأول|بسم الله الرحمن الرحيم)(?=\s)','',s).replace('\n# | والصفات المشبهات بها',' والصفات المشبهات بها')
        s=re.sub(r'\(\s*([^()%]+?)\s*%\s*([^()%]*?)\s*\)',lambda m:one(m[1])+(' … '+one(m[2]) if m[2] else ''),s)
        s=re.sub(r'\s*%\s*',' … ',s).replace('( … ','(').replace(' … )',')')
        s=re.sub(r'\n# \| ','\n### | ',s)
    if k=='tajrid': # الفصل وعنوانه في سطرين، وعناوين مكررة الرموز، وعلامات تنصيص ضاع نصفها
        s=s.replace('"','')
        s=re.sub(r'### \|+ *(?=### )','',s);s=re.sub(r'\n### \|+ *(الفصل \w+)\s*\n+(?:### \|+|#) *(في [^\n]*)',r'\n### | \1: \2',s)
        s=re.sub(r'### \|+ *(?=بسم الله|[^\n]*[.؛،؟] *(?:PageV\S+ *)?\n|(?:\S+ ){10})','# ',s.replace('؟النسبة','النسبة'))
    if k=='qatr': s=re.sub(r'(?<=[^\n#]) (?=[صش] [\u0621-\u064A])','\n# ',s) # ص: المتن، ش: الشرح
    keep=lambda m:'\n# '+' '.join(re.findall(PG,m[0]))+'\n'
    if k=='asfar': # أغلفة المجلدات، وخواتيم الناشر، وتعليقتان للقمشئي والسبزواري دخلتا في المتن بعد خطبة الكتاب
        s=re.sub(r'\n# الحكمة المتعالية في ال[أا]سفار العقلية الأربعة لمؤلفه(?:(?!بسم الله الرحمن)[^\n])*?(?:PageV\d+P001|دار [اإ]حياء التراث العربي بيروت(?: PageV\d+P001)?)','\n# ¶\n# ',s)
        a=s.index('# ملكه لا تسمى مقاما');z=s.index('# الجزء الأول من الأمور العامة');s=s[:a]+' '.join(re.findall(PG,s[a:z]))+'\n'+s[z:]
        s=re.sub(r'\n# (?:إلى هنا تم القسم الأول من العلم|وقد بذلنا جهدنا في تصحيحه|إبراهيم الأميني - |ثم القسم الثاني من السفر الأول ويليه|ونرى من الواجب تقديم الشكر الجزيل والثناء|الناشر \(قم|على رعم ما بذلنا)[^\n]*',lambda m:keep(m)[:-1],s)
    if k=='makasib': # غلاف كل مجلد وبطاقته، ومعجما المفردات، ومقدمة التحقيق
        s=re.sub(r'\n# كتاب المكاسب PageV0(\d)P001.*?PageV0\1P004','',s,flags=re.S)
        s=re.sub(r'\n# إلى هنا تم الجزء الثاني من المكاسب.*?PageV02P310','',s,flags=re.S);a=s.index('# معجم المفردات اشتمل');z=s.index('PageV04P400')+11;s=s[:a]+s[z:]
        a=s.index('PageV05P005')+11;z=s.index('# القول في الخيار وأقسامه وأحكامه PageV05P009');s=s[:a]+'\n'+s[z:]
        s=re.sub(r'\n# (?:تم الجزء|انتهى الجزء)[^\n]*',lambda m:keep(m)[:-1],s)
    s=re.sub(r'<a\b[^>]*>|</?(?:a|span)>:?',' ',s);s=re.sub(r'(?<=\s)\*(?=\s)','',s)
    s=re.sub(r'^(Page)',r'# \1',s,flags=re.M)
    P=[] # [مستوى، نص]
    for l in s.split('\n'):
        l=l.strip()
        m=re.match(r'### ?(\|+|\$)\s*(.*)',l)
        if m:
            t=one(re.sub(PG,'',m[2]));pg=' '.join(re.findall(PG,m[2]))
            if re.fullmatch(r'\d+ ?-?\)?',t): P.append([0,t.rstrip(' -)')+' - '+pg,1]);continue # رقم بند لا عنوان
            if re.search('[\u0621-\u064A]',t) or k=='sadratafsir': P.append([1 if m[1]=='|' else 2,t+(' '+pg if pg else ''),0])
            continue
        t=one(l.lstrip('#'))
        if t=='¶': P.append([9,'',0]) # بداية مجلد: لا يتصل بما قبله
        if not t or t=='¶': continue
        if P and P[-1][0]==0 and (re.fullmatch(PG,t) or P[-1][2]): # علامة الصفحة تتبع ما قبلها، والرقم يتبعه بنده
            P[-1][1]+=' '+t;P[-1][2]=P[-1][2] and bool(re.fullmatch(PG,t));continue
        if k not in('alfiyya','sullam')+POEM+MAQ and P and not (k=='caqil' and '…' in P[-1][1][-90:]) and P[-1][0]==0 and re.search(PG+'$',P[-1][1]) and not re.search(r'[.:؟!»"]$',re.sub(rf'(\s*{PG})+$','',P[-1][1])) and not (HD and any(re.match(h,t) for _,h in HD)): P[-1][1]+=' '+t;continue
        P.append([0,t,0])
    if k=='asfar':
        P=[p for p in P if not re.search('عنينا بتصحيح|ولا يخفى على ذوي البصائر وأهل النظر انه قلما|^تم المجلد الثالث من كتاب',p[1])]
        V={};v=9
        for p in reversed(P): # علامة الصفحة تأتي في آخرها
            g=re.findall(r'PageV(\d+)P',p[1])
            if g: v=int(g[0])
            V.setdefault(v,[]).insert(0,p)
        P=[p for a in sorted(V,key=lambda a:VOL[a]) for p in V[a]]
        for p in P: p[1]=re.sub(r'PageV(\d+)P',lambda m:f'PageV{VOL[int(m[1])]:02}P',p[1])
    w3=lambda t:re.sub(r'[^\u0621-\u064A ]','',re.sub(PG,'',t)).split()
    for i,p in enumerate(P):
        if HD and not p[0] and len(w3(p[1]))<14 and re.match(HD[0][1],p[1]):
            q=next((x for x in P[i+1:i+4] if w3(x[1])),None)
            if q and re.match(HD[0][1],q[1]) and w3(q[1])[:2]==w3(p[1])[:2]: p[1]=' '.join(re.findall(PG,p[1]))
    out=[];last=''
    soft=re.compile(r' (?=(?:ومن|وإن|وان|وإذا|وإذ|ولا|ويجوز|وأما|واما|وليس|واعلم|ولو|وقال|وقيل|ثم|ومنها|فصل|فإن|فان|والحاصل|ولهذا|وكذلك|ولما|وفي) )')
    def cut(t): # فقرة طويلة بلا ترقيم: أسطر جديدة فقط، ولا يُقطع داخل آية
        if len(t.split())<=170 or k in POEM+('alfiyya','sullam','makasib','sharaic','lumca','kifaya'): return [t]
        R=[]
        for x in soft.split(t):
            if R and (len(R[-1].split())<80 or R[-1].count('{')>R[-1].count('}') or R[-1].count('(')>R[-1].count(')')): R[-1]+=' '+x
            else: R.append(x)
        return R
    def put(l,t):
        nonlocal last
        if k=='sahifa' and l and 'الثانية: مناجاة الشاكرين' in t: t=t.replace('الشاكرين','الشاكين') # غلط بالنسخة الرقمية، نصها «إليك أشكو»
        if l:
            j=len(out)-1
            while j>=0 and re.fullmatch('# '+PG,out[j]): j-=1
            if j>=0 and out[j].startswith('###'): # عنوانان متتاليان لشيء واحد (رأس الصفحة ثم العنوان)
                a=out[j].lstrip('#| ')
                if a.split()[:2]==t.split()[:2] and (len(t.split())<4 or len(a.split())<5 or a==t): out[j]='### '+'|'*l+' '+max(a,t,key=len);return
                if k=='sadratafsir' and l==2 and a.startswith('الآي'): out.pop(j)
        if not l: out.extend('# '+x for x in cut(t));return
        out.append('### '+'|'*l+' '+t);last=t
    for l,t,_ in P:
        if l==9: continue
        _l=l
        # أرقام الحواشي
        if k in MAQ and not l: put(0,one(t));continue # أرقام الهوامش حُذفت في ab.py، والأعداد الباقية من المتن
        if not l: t=re.sub(r'\((\d+)\)','',t);t=re.sub(r'(?<=[\u0621-\u064A"»)\]}.،؛:])\d{1,3}(?![\d\]])','',t);t=re.sub(r'(?<=["»)}]) \d{1,2}(?=[ .،]|$)','',t)
        t=re.sub(r'\[\s*\]|(?<=[\u0621-\u064A]) \d{1,2}(?= [\u0621-\u064A])(?! -)','',t)
        t=one(t)
        if not re.sub(PG,'',t).strip(' .-…'):
            if re.search(PG,t): out.append('# '+t)
            continue
        if l:
            if k=='sadratafsir':
                m=re.match(r'\[(\d+)\.([\d\-, ]+)\]',t)
                if m: put(2,'الآية '+m[2].strip() if '-' not in m[2] else 'الآيات '+m[2].strip().replace('-',' إلى '));continue
                t=re.sub(r'^\[\d+ - |\]','',t)
            t=re.sub(r'^\d+ ?- ?|[\[\]]','',t).strip(' .:-')
            if t in('المجلد الأول','المجلد الثاني','المجلد الثالث','المجلد الرابع') or t=='مدخل' or not t: continue
            l=1 if re.match('كتاب|'+('القسم|' if k not in('tajrid','qawacid','shawahid','kasr') else '')+'مقدمة|المقدمة'+{'wusul':'|الكتاب','lumac':'|الكلام في|القول في','tajrid':'|الفصل ا'}.get(k,''),t) or k in('risala','waraqat','alfiyya','sadratafsir','shujac','ajrum','qatr','caqil','isaghuji','sullam') else (1 if _l==1 and (k in DU or k in SA or k in('muzaffar','usul','qawacid','shawahid','kasr')) else 2)
            put(l,t);continue
        parts=[t]
        if k=='asfar': parts=re.split(rf'(?<!في)(?<!هذا)(?<!من)(?<!كل)(?<!وفي) (?=(?:فصل|الفصل {OR}) في |(?:الموقف|المرحلة|الباب|الفن) {OR} في )',t)
        if k=='asfar': parts=[y for x in parts for y in re.split(r'(?<=بسم الله الرحمن الرحيم) (?=المرحلة|السفر|الموقف|واما المطالب|الباب)',x)]
        for t in parts:
            h=next(((a,m) for a,p in HD for m in [re.match(r'(?:\[|\()?(?:'+p+')',t)] if m),None)
            if not h: put(0,t);continue
            W=re.sub(PG,'',t).split();a=h[0]
            if a==1 and k in('lumca','sharaic') and h[1][0].find('كتاب') in range(0,7):
                put(1,re.sub(r'^\(?\d*\)? ?\(?','',h[1][0]).strip(' ()'));z=t[h[1].end():].strip(' ):.،')
                if z: put(0,z)
                continue
            if len(W)<=14: put(a,re.sub(r'^\(?\d*\)? ?\(?(?=كتاب)','',one(re.sub(PG,'',t))).strip(' :.،()[]')); [out.append('# '+g) for g in re.findall(PG,t)];continue
            T=one(re.sub(PG,'',t));e=k in CUT and re.match(r'((?:\S+ ){2,13}?\S+?) \(?(?='+CUT[k]+')',T)
            if k in CUT and re.match('بسم الله|مقدمة المؤلف',T): put(1,'مقدمة المؤلف');put(0,t);continue
            if k=='jamic':
                b=re.match(r'(?:فصل|وصل) \(([^()]{4,70})\)',T);w=T.split()[:14];n=len(w)
                j=next((i for i in range(2,n) if (i>3 and w[i:i+2] in(w[1:3],w[2:4])) or w[i]==w[i-1]),0)
                if b: put(a,T.split()[0]+' '+b[1]);put(0,t);continue
                if j and (not e or j<len(e[1].split())): put(a,re.sub(r'[()\[\]]','',' '.join(w[:j])).strip(' :.،'));put(0,t);continue
            if e: put(a,re.sub(r'[()\[\]]','',e[1]).strip(' :.،'));put(0,t);continue
            c=re.match(r'(.{12,95}?)[:.،؛](?=\s)',T)
            if c and len(c[1].split())>2 and len(c[1].split())<15: T=c[1]
            else: T=' '.join(W[:9])+'…'
            T=re.sub(r'[\[\]]','',T).strip(' :()');put(a,T if T.count('(')==T.count(')') else re.sub('[()]','',T));put(0,t)
    i=next(i for i,x in enumerate(out) if not re.fullmatch('# '+PG,x));return '\n'.join(out[i:])
if __name__=='__main__':
    K=sys.argv[2:] or list(B)
    import maqtal;MQ=('ashura','arbain')
    JW=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'jawshan.txt'),encoding='utf8').read()
    has=lambda k:k in MQ or k=='jawshan' or any(not x.endswith('.yml') for x in glob.glob(f'{O}/*/data/*/*/{B[k][0]}*'))
    if len(K)==len(B): H.PUB={k for k in K if not has(k)};assert all(os.path.exists(f'{H.D}/{k}.json') for k in H.PUB) # المصدر غائب: يبقى كما نُشر
    H.SRC.update({k:maqtal.src(k) if k in MQ else JW if k=='jawshan' else turath.src(k,O) if k in turath.F else prep(k) for k in K if k not in H.PUB});H.B={k:0 for k in B};H.run(K,len(K)==len(B))
    # أشهر الأدعية والزيارات: رابط أول فقرة فيها النص المميز، بشرط العنوان
    import json
    A=[['أدعية مشهورة',[('دعاء كميل','kafcami','دعاء كميل',''),('الجوشن الكبير','kafcami','دعاء الجوشن الكبير',''),('دعاء أبي حمزة الثمالي','kafcami','دعاء السحر دعاء أبي حمزة',''),('دعاء الافتتاح','kafcami','دعاء الافتتاح','أفتتح الثناء'),('دعاء السمات','kafcami','','بدعاء السمات آخر ساعة'),('دعاء المشلول','kafcami','دعاء المشلول',''),('دعاء المجير','kafcami','دعاء المجير',''),('دعاء العهد','kafcami','دعاء العهد',''),('دعاء الندبة','mazar','الدعاء للندبة',''),('دعاء الحسين يوم عرفة','iqbal','','ليس لقضائه دافع'),('المناجاة الشعبانية','iqbal','مروي عن ابن خالويه',''),('مكارم الأخلاق','sahifa','مكارم الاخلاق',''),('الجوشن الصغير','jawshan','دعاء الجوشن الصغير','بِسْمِ'),('دعاء يستشير','kafcami','','المدبر بلا وزير ولا خلق')]],
     # المجموعة الطويلة تنطوي بزر (العنصر الثالث 1)
     ['مناجاة الإمام السجاد (عليه السلام)',[('مناجاة التائبين','sahifa','المناجاة الاولى: ',''),('مناجاة الشاكين','sahifa','المناجاة الثانية: مناجاة الشاكين',''),('مناجاة الخائفين','sahifa','المناجاة الثالثة: ',''),('مناجاة الراجين','sahifa','المناجاة الرابعة: ',''),('مناجاة الراغبين','sahifa','المناجاة الخامسة: ',''),('مناجاة الشاكرين','sahifa','المناجاة السادسة: ',''),('مناجاة المطيعين','sahifa','المناجاة السابعة: ',''),('مناجاة المريدين','sahifa','المناجاة الثامنة: ',''),('مناجاة المحبين','sahifa','المناجاة التاسعة: ',''),('مناجاة المتوسلين','sahifa','المناجاة العاشرة: ',''),('مناجاة المفتقرين','sahifa','المناجاة الحادية عشرة: ',''),('مناجاة العارفين','sahifa','المناجاة الثانية عشرة: ',''),('مناجاة الذاكرين','sahifa','المناجاة الثالثة عشرة: ',''),('مناجاة المعتصمين','sahifa','المناجاة الرابعة عشرة: ',''),('مناجاة الزاهدين','sahifa','المناجاة الخامسة عشرة: ','')]],
     ['زيارات مشهورة',[('زيارة عاشوراء','kafcami','زيارة عاشوراء',''),('زيارة وارث','mazar','زيارة سيدنا ابي عبد الله الحسين بن علي','يا وارث آدم'),('زيارة الأربعين','mazar','يوم العشرين من صفر',''),('زيارة أمين الله','kafcami','مروي عن السجاد','أمين الله'),('الزيارة الجامعة','mazar','زيارة جامعة لسائر الأئمة','وموضع الرسالة')]],
     ['أذكار اليوم',[('الصباح والمساء','adhkar','عند الصباح وعند المساء',''),('بعد الصلاة','adhkar','الأذكار بعد الصلاة',''),('الاستخارة','adhkar','دعاء الاستخارة',''),('السفر','adhkar','إذا ركب دابته',''),('النوم','adhkar','إذا أراد النوم','')]]]
    J=lambda f:json.load(open(f'{H.D}/{f}.json',encoding='utf8'));R=[]
    for g,L in A:
        r=[]
        for n,k,h,t in L:
            I=J(k if k!='bihar' else '../hadith/bihar');hit=None;T=''
            for i,x in enumerate(I):
                if x[0]: T=x[1]
                if x[4]<0 or h not in T: continue
                S=[y for y in J(f"{'../hadith/' if k=='bihar' else ''}{k}/{x[4]}")[x[5]] if isinstance(y,str)]
                j=next((j for j,y in enumerate(S) if t in y),None)
                if j is not None: hit=f'#h-{k}-{i}'+(f'-{j}' if j or n=='دعاء يستشير' else '');break
            assert hit,n
            r.append([n,hit]);print(n,hit,T[:50])
        R.append([g,r]+([1] if len(r)==15 else []))
    json.dump(R,open(f'{H.D}/adiya.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
