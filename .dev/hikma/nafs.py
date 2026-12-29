#!/usr/bin/env python3
"""دروس «علم النفس» للقراءة داخل الموقع: المجلّد الأول من ملف وورد، والثاني من PDF، إلى hikma/durus/nafs-N.html
python3 .dev/hikma/nafs.py <المجلد الأول.docx> <المجلد الثاني.pdf>   (الملفان في درايف الشيخ؛ يحتاج pymupdf و lxml و pillow)"""
import sys, os, re, json, html, zipfile, io, unicodedata, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mantiq as M, pymupdf
from lxml import etree
from PIL import Image
OUT = M.R + "durus"; esc = lambda t: html.escape(t, 0); num = M.num
os.makedirs(OUT + "/nf", exist_ok=True)
L = []            # [العنوان، [أجزاء]]
G = []            # [اسم المجموعة، عدد الدروس]
def les(t): L.append([t.strip(), [], []]); G[-1][1] += 1
def pic(im, nm):
    im = im.convert("RGB")
    if im.width > 1100: im = im.resize((1100, im.height * 1100 // im.width), Image.LANCZOS)
    im.save(f"{OUT}/nf/{nm}.webp", quality=80, method=4); return f'<p class="fg"><img src="durus/nf/{nm}.webp" alt="شكل توضيحي من الكتاب" loading="lazy"></p>'
def tidy(x):
    x = re.sub(r"</strong>(\s*)<strong>", r"\1", x); return re.sub(r"\s+([،.:؛؟!»)])", r"\1", re.sub(r"\s+", " ", x)).strip()

# المراجع الإنجليزية تنقلب في ملف الكتاب نفسه؛ تُعاد إلى ترتيبها بالكلمات نفسها
EN = [
    ('Peterson وCharacter Strengths and Virtues،Seligman (٢٠٠٤)', 'Peterson وSeligman، Character Strengths and Virtues (٢٠٠٤)'),
    ('Big»،Psychology Today ٥ Personality Traits»', 'Psychology Today، «Big 5 Personality Traits»'),
    ('HEXACO»،casrai.org»', 'casrai.org، «HEXACO»'),
    ('Frye وAytac وPredicting Gratitude Based on Personality Traits: A»،Dornisch Meta-Analysis»', 'Frye وAytac وDornisch، «Predicting Gratitude Based on Personality Traits: A Meta-Analysis»'),
    ('Spending Money on» ,Elizabeth W. Dunn, Lara B. Aknin, Michael I. Norton Science, vol ,«Others Promotes Happiness. ٣١٩, no. ٥٨٧٠ (٢٠٠٨), pp. ١٦٨٧–١٦٨٨.', 'Elizabeth W. Dunn, Lara B. Aknin, Michael I. Norton, «Spending Money on Others Promotes Happiness», Science, vol. 319, no. 5870 (2008), pp. 1687–1688.'),
    ('Kibeom Lee وHEXACO Personality Inventory-Revised،Michael C. Ashton،', 'Kibeom Lee وMichael C. Ashton، HEXACO Personality Inventory-Revised،'),
    ('The Brain» ,Neil Garrett, Stephanie C. Lazzaro, Dan Ariely, Tali Sharot Nature Neuroscience, vol ,«Adapts to Dishonesty. ١٩, no. ١٢ (٢٠١٦), pp. ١٧٢٧– ١٧٣٢.', 'Neil Garrett, Stephanie C. Lazzaro, Dan Ariely, Tali Sharot, «The Brain Adapts to Dishonesty», Nature Neuroscience, vol. 19, no. 12 (2016), pp. 1727–1732.'),
    ('Hedonic Relativism and Planning» ,Philip Brickman and Donald T. Campbell the Good Society»', 'Philip Brickman and Donald T. Campbell, «Hedonic Relativism and Planning the Good Society»'),
    ('University of) «Active Listening» ,Carl R. Rogers and Richard E. Farson Chicago, Industrial Relations Center, ١٩٥٧).', 'Carl R. Rogers and Richard E. Farson, «Active Listening» (University of Chicago, Industrial Relations Center, 1957).'),
    ('Cross-Cultural and Cross-Disciplinary Syntheses ?What Is Wisdom»،Walsh»،', 'Walsh، «What Is Wisdom? Cross-Cultural and Cross-Disciplinary Syntheses»،'),
    ('Specific phobias: Symptoms and causes»،Mayo Clinic»', 'Mayo Clinic، «Specific phobias: Symptoms and causes»'),
    ('Therapy for Anxiety Disorders»،HelpGuide»', 'HelpGuide، «Therapy for Anxiety Disorders»'),
    ('Causes of phobias»،Mental Health UK»', 'Mental Health UK، «Causes of phobias»'),
    ('Anxiety Disorders»،National Institute of Mental Health»', 'National Institute of Mental Health، «Anxiety Disorders»'),
    ('Specific phobias»،Mayo Clinic»', 'Mayo Clinic، «Specific phobias»'),
    ('PMC٤٦١٠٦١٨', 'PMC4610618'),
    ('Control anger before it controls you» ,American Psychological Association»', 'American Psychological Association, «Control anger before it controls you»'),
    ('Strategies for controlling your anger» ,American Psychological Association»', 'American Psychological Association, «Strategies for controlling your anger»'),
    ('Controlling anger before it controls» ,American Psychological Association you»', 'American Psychological Association, «Controlling anger before it controls you»'),
    ('Anger management» ,Mayo Clinic: ١٠ tips to tame your temper»', 'Mayo Clinic, «Anger management: 10 tips to tame your temper»'),
    ('Cognitive-behavioral therapy in the» ,Aaron T. Beck and Ernesto Fernandez Cognitive Therapy and Research, vol ,«treatment of anger: A meta-analysis. ٢٢, no. ١ (١٩٩٨), pp. ٦٣–٧٤', 'Aaron T. Beck and Ernesto Fernandez, «Cognitive-behavioral therapy in the treatment of anger: A meta-analysis», Cognitive Therapy and Research, vol. 22, no. 1 (1998), pp. 63–74'),
    ("Effectiveness of anger» ,Del Vecchio and O'Leary Clinical ,«treatments for specific anger problems: A meta-analytic review Psychology Review, vol. ٢٤, no. ١ (٢٠٠٤), pp. ١٥–٣٤.", "Del Vecchio and O'Leary, «Effectiveness of anger treatments for specific anger problems: A meta-analytic review», Clinical Psychology Review, vol. 24, no. 1 (2004), pp. 15–34."),
    ('Calvin S. Hall وThe Individual and His Dreams،Vernon J. Nordby', 'Calvin S. Hall وVernon J. Nordby، The Individual and His Dreams'),
    ('The Scientific Study of Dreams،G. William Domhoff', 'G. William Domhoff، The Scientific Study of Dreams'),
    ('The Invasion of the Concept Snatchers: The Origins»،G. William Domhoff, Dreaming،«Distortions, and Future of the Continuity Hypothesis،', 'G. William Domhoff، «The Invasion of the Concept Snatchers: The Origins, Distortions, and Future of the Continuity Hypothesis»، Dreaming،'),
    ('Potts،van Jaarsveld،Lally وHow are habits formed: Modelling habit»،Wardle European Journal of Social Psychology،«formation in the real world،', 'Lally، van Jaarsveld، Potts وWardle، «How are habits formed: Modelling habit formation in the real world»، European Journal of Social Psychology،'),
    ('Terry E. Robinson وThe Neural Basis of Drug Craving»،Kent C. Berridge: Brain Research Reviews،«An Incentive-Sensitization Theory of Addiction،', 'Terry E. Robinson وKent C. Berridge، «The Neural Basis of Drug Craving: An Incentive-Sensitization Theory of Addiction»، Brain Research Reviews،'),
    ('Alan Marlatt وRelapse Prevention: Maintenance Strategies in،Judith Gordon New York: Guilford Press،the Treatment of Addictive Behaviors،', 'Alan Marlatt وJudith Gordon، Relapse Prevention: Maintenance Strategies in the Treatment of Addictive Behaviors، New York: Guilford Press،'),
    ('Thomas R. Kirchner وSaul Shiffman وRelapse dynamics»،E. Paul Wileyto -during smoking cessation: Recurrent abstinence violation effects and lapse PMCID: PMC٣٢٩٦٢٨٩،«relapse progression', 'Thomas R. Kirchner وSaul Shiffman وE. Paul Wileyto، «Relapse dynamics during smoking cessation: Recurrent abstinence violation effects and lapse-relapse progression»، PMCID: PMC3296289'),
    ('Hartshorne وStudies in the Nature of Character،May، المجلد الأول: Studies in New York: Macmillan،Deceit،', 'Hartshorne وMay، Studies in the Nature of Character، المجلد الأول: Studies in Deceit، New York: Macmillan،'),
    ('Toward a structure- and process-integrated view of»،William Fleeson Journal of Personality and،«personality: Traits as density distributions of states Social Psychology،', 'William Fleeson، «Toward a structure- and process-integrated view of personality: Traits as density distributions of states»، Journal of Personality and Social Psychology،'),
]
# كلمات التصقت أو تقدّمت علامتها
FW = [("ففلث", "فثلث"), ('فهوكل', 'فهو كل'), ('ولذلككان', 'ولذلك كان'), ('ولوكان', 'ولو كان'), ('يحفظه،كما', 'يحفظه، كما'), ('سمُّي', 'سُمّي'), ('وتهُذّب', 'وتُهذّب'), ('تهُدم', 'تُهدم'), ('تُضَّيع', 'تُضيَّع'), ('يأُجر', 'يُأجر'), ('لألٍم', 'لألمٍ')]
used = collections.Counter()
def fix(t, F):
    for a, b in F:
        if a in t: used[a] += 1; t = t.replace(a, b)
    return t
# ---- المجلّد الأول
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"; A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"; REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
z = zipfile.ZipFile(sys.argv[1]); X = lambda n: etree.fromstring(z.read("word/" + n))
rel = {r.get("Id"): r.get("Target") for r in X("_rels/document.xml.rels")}
FN = {f.get(W + "id"): "".join(t.text or "" for t in f.iter(W + "t")).strip() for f in X("footnotes.xml")}
def para(p):
    o = []
    for r in p.iter(W + "r"):
        f = r.find(W + "footnoteReference")
        if f is not None: L[-1][2].append(FN[f.get(W + "id")]); o.append(f"<sup>({num(len(L[-1][2]))})</sup>"); continue
        t = "".join((x.text or "") if x.tag == W + "t" else " " if x.tag in (W + "br", W + "tab") else "" for x in r)
        if not t: continue
        b = r.find(f"{W}rPr/{W}b"); b = b is not None and b.get(W + "val") not in ("0", "false")
        o.append(f"<strong>{esc(t)}</strong>" if b and t.strip() else esc(t))
    return tidy("".join(o))
pend = []; on = 0; ch = ""
for e in X("document.xml")[0]:
    if e.tag == W + "tbl":
        rows = [["".join(t.text or "" for t in c.iter(W + "t")) for c in r.iter(W + "tc")] for r in e.iter(W + "tr")]
        L[-1][1].append('<table class="tb">' + "".join("<tr>" + "".join(f"<{'td' if i else 'th'}>{esc(c)}</{'td' if i else 'th'}>" for c in r) + "</tr>" for i, r in enumerate(rows)) + "</table>"); continue
    if e.tag != W + "p": continue
    s = e.find(f"{W}pPr/{W}pStyle"); s = s.get(W + "val") if s is not None else ""; tx = "".join(t.text or "" for t in e.iter(W + "t")).strip()
    if s == "Heading1": continue
    if s == "Heading2":
        if tx == "الفهرس": break
        on = 1
        if tx == "المقدمة": G.append(["مقدّمة المجلّد الأول", 0]); les("مقدّمة المجلّد الأول"); continue
        if tx.startswith("خاتمة"): G.append([tx, 0]); les(tx); continue
        G.append(["المجلّد الأول، " + tx, 0]); ch = 1; continue
    if not on: continue
    if s == "Heading3":
        if ch and L and L[-1][0] == "\0": L[-1][0] = tx; ch = ""; L[-1][1].append(f"<h3>{esc(tx)}</h3>") if L[-1][1] else 0; continue
        les(tx); ch = ""; continue
    if ch and (not L or L[-1][0] != "\0"): les("\0")
    if s in ("Heading4", "Heading5"): L[-1][1].append(f"<h3>{esc(tx)}</h3>"); continue
    for b in e.iter(A + "blip"):
        n = rel[b.get(REL + "embed")]; L[-1][1].append(pic(Image.open(io.BytesIO(z.read("word/" + n))), "1-" + re.sub(r"\D", "", n)))
    h = para(e)
    if h: L[-1][1].append(f"<p>{h}</p>")
V1 = len(L)

# ---- المجلّد الثاني
d = pymupdf.open(sys.argv[2]); M.FIX, M.PAIR = {}, {}; T = M.table([d]); T[("TraditionalArabic", 589)] = "للَّه"   # لفظ الجلالة رقعة واحدة
comb = unicodedata.combining; mk = lambda t: all(comb(c) for c in t)
def rows(p):
    Q = []
    for s in p.get_texttrace():
        for u, g, o, b in s["chars"]:
            if g != -1 and T[(s["font"], g)]: t = T[(s["font"], g)]; Q.append([o[1], b[0], b[2], t, s["size"], mk(t), "Bold" in s["font"], []])
    nx = None
    for x in reversed(Q):                       # العلامة تسبق حرفها في الملف
        if x[5]: nx and nx[7].insert(0, x)
        else: nx = x
    R = []
    for x in Q:
        if x[5]: continue
        r = next((r for r in R if abs(r[0] - x[0]) < 7), None)
        if r is None: r = [x[0], []]; R.append(r)
        r[1].append(x); x[4] > 11 and r.__setitem__(0, x[0])
    out = []
    for y, F in sorted(R, key=lambda r: r[0]):
        ink = sorted([x for x in F if x[3].strip()], key=lambda x: -(x[1] + x[2]) / 2); sp = [x for x in F if not x[3].strip()]
        if not ink: continue
        sz = collections.Counter(round(x[4]) for x in ink).most_common(1)[0][0]; o = []
        for i, x in enumerate(ink):
            if i:
                a = ink[i - 1]; g = a[1] - x[2]; near = any(x[2] - 2 < (q[1] + q[2]) / 2 < a[1] + 2 for q in sp)
                if (near and g > 1.2) or g > 6: o.append([" ", 0, 0])
            t = x[3]
            for m in x[7]:                      # رقعة حرفين: موضع العلامة يدل على حرفها
                c = m[3]
                if len([q for q in t if not comb(q)]) > 1 and t not in ("لا", "لأ", "لإ", "لآ", "للَّه") and (m[1] + m[2]) / 2 > (x[1] + x[2]) / 2: t = t[0] + c + t[1:]
                elif t[:1] == "ل" and t[1:2] in ("ا", "أ", "إ", "آ") and c not in "ًٌٍ": t = t[0] + c + t[1:]
                else: t += c
            o.append([t, x[6], x[4] < sz - 2 and t.isdigit()])
        k = 0                                   # اللاتيني والأرقام من اليسار، مع ما بينها
        lt = lambda q: not q[2] and re.match(r"[0-9٠-٩A-Za-z]", q[0])
        while k < len(o):
            if not lt(o[k]): k += 1; continue
            e = k
            while e + 1 < len(o):
                j = e + 1
                while j < len(o) and not o[j][2] and re.fullmatch(r"[ .,:&'/\-–]", o[j][0]): j += 1
                en = lambda q: re.match(r"[A-Za-z]", q[0])
                if j < len(o) and lt(o[j]) and (j == e + 1 or (en(o[j]) and en(o[e])) or (o[e + 1][0] in "/" and j == e + 2)): e = j
                else: break
            o[k:e + 1] = o[k:e + 1][::-1]; k = e + 1
        out.append((y, max(x[2] for x in ink), min(x[1] for x in ink), sz, o))
    return out
Q = json.load(open(M.R + "quran/q.json", encoding="utf8"))["s"]
P = [rows(p) for p in d]; warn = []; cur = None; prev = None; stop = 0
def flush():
    global cur
    if not cur: return
    x = "".join((f"\0{t[1:]}\0" if t[0] == "\1" else t) for t in cur); cur = None
    L[-1][1].append(["p", x])
for n, R in enumerate(P):
    if n < 2 or stop: continue
    notes = {}; k = None; seen = set()
    for y, r, l, sz, o in R:
        if sz <= 13 and y > 400:
            if o[0][2]: k = o[0][0]; notes[k] = ""; o = o[1:]
            if k: notes[k] += " " + "".join(q[0] for q in o)
    im = [tuple(i["bbox"]) for i in d[n].get_image_info()]
    it = [(b[1] + 9, "fig", b) for b in im] + [(R_[0], "ln", R_) for R_ in R if not any(b[1] < R_[0] < b[3] for b in im)]
    for y, kd, v in sorted(it, key=lambda q: q[0]):
        if kd == "fig":
            flush(); x = d[n].get_pixmap(dpi=200, clip=pymupdf.Rect(v)); L[-1][1].append(pic(Image.frombytes("RGB", (x.width, x.height), x.samples), f"2-{n + 1}")); prev = None; continue
        y, r, l, sz, o = v
        if (sz <= 13 and y > 400) or (y > 618 and "".join(q[0] for q in o).strip().isdigit()): continue
        s = "".join(q[0] for q in o).strip()
        if sz >= 21:
            flush(); prev = None
            if s == "الفهرس": stop = 1; break
            if s == "المقدمة": G.append(["مقدّمة المجلّد الثاني", 0]); les(G[-1][0])
            elif s.startswith("خاتمة"): G.append(["خاتمة المجلّد الثاني", 0]); les(G[-1][0])
            else: G.append(["المجلّد الثاني، " + s, 0]); new = s
            continue
        if sz == 19:
            flush(); prev = None
            if L[-1][0] == "\0": L[-1][0] = s; L[-1][1].append(f"<h3>{esc(s)}</h3>")
            else: les(s)
            continue
        if G[-1][1] == 0: les("\0")
        if prev is None or (prev[0] == n and y - prev[1] >= 32.5 and (prev[2] > 65 or prev[3])) or (prev[2] > 65): flush()
        if cur is None: cur = []
        elif cur[-1] != " ": cur.append(" ")
        for i, q in enumerate(o):
            if q[2]:
                if q[0] not in notes: warn.append((n + 1, q[0], s[:50])); continue
                seen.add(q[0])
                L[-1][2].append(notes[q[0]]); cur.append("\1" + str(len(L[-1][2])))
            else: cur.append(q[0])
        prev = (n, y, l, bool(re.search(r"[.؟!:»]$", s)))
    if set(notes) - seen: warn.append(("هامش بلا رقم في المتن", n + 1, set(notes) - seen))
flush()
nfc = lambda t: re.sub("([\u064b-\u0652])\\1", r"\1", unicodedata.normalize("NFC", t))
sk = lambda t: re.sub("[^ب-و]|ؤ", "", re.sub("[\u0640ىئ]", "", M.bare(t)))   # بلا ألف ولا همزة ولا ياء
AY = []                                         # كل سورة: الهيكل المتصل، ومواضع حدود كلماته
for S in Q:
    t, at_, w = "", [], []
    for i, a in enumerate(S["a"], 1):
        for x in a.split(" "): at_.append(len(t)); w.append((x, i)); t += sk(x)
    AY.append((S["n"], t, at_ + [len(t)], w))
def ayah(m):
    """نص الآية من المصحف حرفًا وحركة بدل المقروء من الملف"""
    g = sk(m[1]); hit = []
    for n, t, at_, w in AY:
        x = t.find(g)
        while x >= 0 and len(g) > 3:
            if x in at_ and x + len(g) in at_: hit.append((n, w[len(at_) - 1 - at_[::-1].index(x):at_.index(x + len(g))]))
            x = t.find(g, x + 1)
    if not hit: warn.append(("آية لم توجد", m[1])); return m[0]
    if len({" ".join(x for x, _ in h[1]) for h in hit}) > 1: h_ = [h for h in hit if any(h[0] in nt for nt in NT)]; hit = h_ or hit; h_ or warn.append(("آية في أكثر من موضع", m[1], [h[0] for h in hit]))
    rep["آية"] += 1; h = hit[0][1]; o = ""
    for i, (x, a) in enumerate(h): o += (" ۝ " if i and h[i - 1][1] != a else " " if i else "") + x
    return "﴿" + o + "﴾"
rep = collections.Counter()
bdi = lambda t: re.sub(r"«?[A-Za-z][A-Za-z0-9 ,.:&;'?()/–«»-]*[A-Za-z0-9.»)]", lambda m: f'<bdi dir="ltr">{m[0]}</bdi>', t)
for q in L[V1:]:
    NT = q[2]
    for i, x in enumerate(q[1]):
        if isinstance(x, list): t = fix(esc(re.sub("﴿([^﴾]*)﴾", ayah, nfc(x[1]))), FW); q[1][i] = "<p>" + tidy(re.sub(r"\s*\0(\d+)\0", lambda m: f"<sup>({num(m[1])})</sup>", t)) + "</p>"
    q[2] = [fix(fix(tidy(nfc(x)), EN), FW) for x in q[2]]
i = 0                                           # المقدّمة مع الفصل الأول، والخاتمة مع الأخير
while i < len(G):
    if "مقدّمة" in G[i][0]: G[i + 1][1] += G[i][1]; del G[i]
    elif "خاتمة" in G[i][0]: G[i - 1][1] += G[i][1]; del G[i]
    else: i += 1
import glob
for f in glob.glob(OUT + "/nafs-*.html"): os.remove(f)
for i, (t, b, nt) in enumerate(L, 1):
    h = b + (['<div class="notes">' + "".join(f"<p><b>({num(j)})</b> {bdi(tidy(esc(x)))}</p>" for j, x in enumerate(nt, 1)) + "</div>"] if nt else [])
    open(f"{OUT}/nafs-{i}.html", "w", encoding="utf8").write("\n".join(h) + "\n")
print("دروس", len(L), "الأول", V1, rep, "هوامش", sum(len(q[2]) for q in L)); [print("!", w) for w in warn]; [print(g) for g in G]; [print('لم يُستعمل', a) for a, _ in EN + FW if not used[a]]
p = M.R + "data.js"; s = open(p, encoding="utf8").read()
v = "les: " + json.dumps(["nafs", "اقرأ الدروس هنا، درسًا درسًا", [q[0] for q in L], [g[1] for g in G], [g[0] for g in G]], ensure_ascii=False) + ","
s = re.sub(r'(\{ id: "nafs",)( les: \[.*?\]\],)? ', lambda m: m[1] + " " + v + " ", s, count=1); open(p, "w", encoding="utf8").write(s)
