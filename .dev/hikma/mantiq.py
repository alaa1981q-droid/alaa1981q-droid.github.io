#!/usr/bin/env python3
"""دروس «شرح المنطق» للقراءة داخل الموقع: من ملفات PDF الأربعة إلى hikma/durus/mantiq-N.html
النص يُقرأ من أرقام أشكال الحروف (الملف نفسه يُسقط الألف عند النسخ). python3 -I .dev/hikma/mantiq.py  (يحتاج pymupdf)"""
import fitz, collections, unicodedata, re, os, html, json, sys, hashlib
from concurrent.futures import ProcessPoolExecutor
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../hikma/")
H, HB, MD = "\u0654", "\u0655", "\u0653"
FIX = {"B": {12: "ا", 699: "لا", 700: "لا", 1065: "", 1091: "\u064e", 1308: "", 1084: H, 1085: HB, 1100: MD}, "B-Bold": {12: "ا", 699: "لا", 700: "لا", 1307: "", 1083: H, 1084: HB, 1099: MD}}
PAIR = {"أَ": H + "\u064e", "أُ": H + "\u064f"}
def table(ds):
    c = collections.defaultdict(collections.Counter)
    for d in ds:
        for p in d:
            for s in p.get_texttrace():
                C = s["chars"]
                for i, x in enumerate(C):
                    if x[1] == -1: continue
                    t = chr(x[0]); k = i + 1
                    while k < len(C) and C[k][1] == -1: t += chr(C[k][0]); k += 1
                    c[(s["font"], x[1])][t] += 1
    T = {}
    for (f, g), v in c.items():
        t = FIX.get(f, {}).get(g)
        if t is None:
            t = v.most_common(1)[0][0]; t = PAIR.get(t, t)
            assert "\ufffd" not in t, (f, g, v)
        T[(f, g)] = t
    return T
mark = lambda t: t != "" and all(unicodedata.combining(c) for c in t)
def lines(p, T):
    """[(y، يمين، يسار، حجم، [(نص، غامق، مرفوع)])]"""
    L = []
    for s in p.get_texttrace():
        for u, g, o, b in s["chars"]:
            if g == -1: continue
            t = T[(s["font"], g)]
            if not t: continue
            L.append([o[1], o[0], b[2], t, "Bold" in s["font"], s["size"], mark(t)])
    # العلامة تتبع الحرف الذي بعدها في الملف
    nx = None
    for x in reversed(L):
        if x[6] and nx: x[0], x[5] = nx[0], nx[5]
        else: nx = x
    rows = []
    for x in L:
        r = next((r for r in rows if abs(r[0] - x[0]) < 7), None)
        if r is None: r = [x[0], []]; rows.append(r)
        elif x[5] > 14 and not any(q[5] > 14 for q in r[1]): r[0] = x[0]
        r[1].append(x)
    out = []
    for y, G in sorted(rows, key=lambda r: r[0]):
        # مقاطع السطر من اليسار إلى اليمين، ثم يُعكس
        seg = []
        for x in G:
            if seg and seg[-1][-1][4] == x[4] and (x[1] >= seg[-1][-1][1] - 14): seg[-1].append(x)
            else: seg.append([x])
        seg.sort(key=lambda q: sorted(z[1] for z in q)[len(q) // 2])
        F = [x for q in seg for x in q][::-1]
        big = max(x[5] for x in F); base = max(set(round(x[5]) for x in F if not x[6]), key=lambda v: sum(round(x[5]) == v for x in F))
        o = []
        for x in F:
            t, up = x[3], round(x[5]) < base - 2
            if x[6] and o:
                if o[-1][0].endswith("لا"):
                    if H not in t and HB not in t and MD not in t and "\u064b" not in t and not (t == "\u0650" and HB in o[-1][3]): o[-1][0] = o[-1][0][:-1] + t + "ا"; continue
                    o[-1][3] += t
                o[-1][0] += t; continue
            o.append([t, x[4], up, ""])
        # الأرقام واللاتيني تُقرأ من اليسار
        k = 0; dg = lambda t: re.match(r"[0-9٠-٩A-Za-z]", t)
        while k < len(o):
            e = k
            while e < len(o) and dg(o[e][0]): e += 1
            if e - k > 1: o[k:e] = o[k:e][::-1]
            k = max(e, k + 1)
        run = []
        for t, b, u, _ in o:
            if run and run[-1][1:] == [b, u]: run[-1][0] += t
            else: run.append([t, b, u])
        for r in run: r[0] = unicodedata.normalize("NFC", r[0])
        out.append((y, max(x[2] for x in F), min(x[1] for x in F), base, run))
    return out
txt = lambda l: "".join(r[0] for r in l[4]).strip()
def job(j):
    ds = [fitz.open(R + f"kutub/sharh-mantiq-juz{k}.pdf") for k in (1, 2, 3, 4)]
    return j, [(lines(p, TT), [(tuple(i["bbox"]), i["xref"]) for i in p.get_image_info(xrefs=True)], [tuple(x["rect"]) for x in p.get_drawings()]) for p in ds[j - 1]], ds[j - 1].get_toc()
TT = None
def init(t):
    global TT; TT = t

DUP = re.compile("([\u064b-\u0652])\\1")
def clean(t):
    t = DUP.sub(r"\1", unicodedata.normalize("NFC", t))
    return t.replace("الَّه", "اللَّه").replace("لَِّه", "لِلَّه").replace("ﷲ", "الله").replace("شَيْء٭", "شَيْءٌ")  # نجمة مكان التنوين في الملف
bare = lambda t: re.sub(r"\s+", " ", re.sub("[\u0610-\u061a\u064b-\u0652\u0653-\u065f\u0670\u06d6-\u06ed\u0640]", "", t.replace("ٱ", "ا"))).strip()
AR = "٠١٢٣٤٥٦٧٨٩"
num = lambda n: "".join(AR[int(c)] for c in str(n))
def ayat():
    """مرجع الآية إذا وُجد نصها في موضع واحد من المصحف"""
    q = json.load(open(R + "quran/i.json", encoding="utf8")); names = json.load(open(R + "quran/q.json", encoding="utf8"))["s"]
    f = lambda t: re.sub("[أإآ]", "ا", bare(t)).replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي")
    A = []
    for i, u in enumerate(q):
        t, pos = " ", []
        for a in u: pos.append(len(t) - 1); t += f(a) + " "
        A.append((i, t, pos))
    def find(t):
        w = " " + f(re.sub("[^\u0600-\u06ff ]", " ", clean(t))) + " "
        if len(w) < 8: return None
        h = []
        for i, a, pos in A:
            x = a.find(w)
            while x >= 0:
                k = [z for z, p in enumerate(pos) if p <= x][-1]; e = [z for z, p in enumerate(pos) if p < x + len(w) - 1][-1]
                h.append((i, k, e)); x = a.find(w, x + 1)
        if len(h) != 1: return None
        i, k, e = h[0]; return f"سورة {names[i]['n']}، " + (f"الآية {num(k + 1)}" if e == k else f"الآيتان {num(k + 1)}–{num(e + 1)}" if e == k + 1 else f"الآيات {num(k + 1)}–{num(e + 1)}")
    return find
def build(P, ds, out):
    find = ayat(); T = []; rep = collections.Counter(); lost = []; toc = []
    os.makedirs(out + "/mq", exist_ok=True); figs = []
    for j in (1, 2, 3, 4):
        pages, t = P[j]; cur = None; Ls = []
        for l, x, n in t:
            if x.startswith("الدرس"): toc.append(bare(x).replace(" ", ""))
        for n, (L, I, D) in enumerate(pages):
            if n < 2: continue
            box = []
            for d in sorted([b for b, _ in I] + [d for d in D if d[2] - d[0] > 300 and d[3] - d[1] > 20 and round(d[0]) == 57], key=lambda d: d[1]):
                head = any(re.match("الدرس ", txt(l)) and l[4][0][1] and d[1] - 5 < l[0] < d[3] + 5 for l in L) and d not in [b for b, _ in I]
                if head: continue
                if box and d[1] < box[-1][3] - 2: box[-1] = (57, box[-1][1], 425, max(box[-1][3], d[3]))
                else: box.append((57, d[1], 425, d[3]))
            it = [(b[1] + 10, "fig", b) for b in box] + [(l[0], "ln", l) for l in L if not any(b[1] <= l[0] <= b[3] + 1 for b in box)]
            for y, k, v in sorted(it, key=lambda z: z[0]):
                if k == "ln":
                    s = txt(v)
                    if not s or (v[3] <= 12 and y > 640): continue
                    if s == "فهرس الدروس": cur = None; break_ = True; pages = []; break
                    if v[3] > 18: cur = cur and {**cur, "stop": 1}; Ls and cur and None; cur = None; continue
                    if v[3] == 16 and all(r[1] for r in v[4] if r[0].strip()) and re.fullmatch(r"الدرس [\u0600-\u06ff ]{4,40}", s) and abs((v[1] + v[2]) / 2 - 241) < 5:
                        cur = {"o": s, "t": [], "b": [], "v": j}; Ls.append(cur); continue
                if cur is None: continue
                if k == "ln" and v[3] == 18 and not cur["b"]:
                    cur["t"].append((y, n, s)); cur.setdefault("hd", (n, D)); continue
                cur["b"].append((n, y, k, v))
            else: continue
            break
        T += Ls
    TT = []
    for q, L in enumerate(T, 1):
        # سطور 18 الأولى: العنوان حتى الخط الأسود، وما بعده عنوان فرعي
        n0, D = L["hd"]; hr = max(d[3] for d in D if round(d[0]) == 57 and d[3] - d[1] < 140 and d[1] <= L["t"][0][0])
        ti = [s for y, n, s in L["t"] if n == n0 and y < hr + 2]; rest = [(n, y, "ln", (y, 300, 180, 18, [[s, True, False]])) for y, n, s in L["t"] if not (n == n0 and y < hr + 2)]
        title = clean(" ".join(ti)); TT.append(title)
        O = []; notes = []; par = None; prev = None; fn = None; pend = []
        def close():
            nonlocal par
            if par: O.append(["p", par]); par = None
        for n, y, k, v in rest + L["b"]:
            if k == "fig":
                close(); nm = f"{L['v']}-{n + 1}-{int(y)}"; figs.append((L["v"], n, v, nm)); O.append(["fig", nm]); prev = None; continue
            if v[3] <= 13:
                s = txt(v); m = re.match(r"^([٠-٩]+)\s*-\s*(.*)$", s)
                if m: notes.append([m[1], m[2]])
                elif notes: notes[-1][1] += " " + s
                continue
            if v[3] == 18:
                close(); s = clean(txt(v))
                if O and O[-1][0] == "h" and O[-1][2] == n and y - O[-1][3] < 40: O[-1][1] += " " + s; O[-1][3] = y
                else: O.append(["h", s, n, y])
                prev = None; continue
            new = prev is None or (prev[0] == n and y - prev[1] >= 33.5) or prev[2] > 65
            if new: close(); par = []
            elif par and not par[-1][0].endswith(" "): par.append([" ", par[-1][1], False])
            par += [list(r) for r in v[4]]; prev = (n, y, v[2])
        close()
        # الهوامش: الفارغ في الملف يُكمَّل إن كان آية معلومة الموضع، وإلا يُحذف رقمه
        nt = dict((a, b.strip()) for a, b in notes); keep = []; flat = [(o, r) for o in O if o[0] == "p" for r in o[1]]
        for i, (o, r) in enumerate(flat):
            if not r[2]: continue
            m = re.sub("[^٠-٩]", "", r[0])
            if not m: r[2] = False; continue
            b = nt.get(m, "")
            if b: rep["هامش مكتوب"] += 1
            else:
                bef = "".join(x[1][0] for x in flat[:i])
                a = re.findall("﴿([^﴾]*)﴾", bef); b = a and re.search("﴾[^﴿]{0,3}$", bef) and find(a[-1])
                if b: rep["آية أُكمل مرجعها"] += 1
                else: rep["هامش فارغ حُذف رقمه"] += 1; lost.append((q, bef[-60:])); r[0] = ""; continue
            keep.append(b); r[0] = f"\0{len(keep)}\0"
        h = []
        for o in O:
            if o[0] == "h": h.append(f"<h3>{html.escape(o[1], 0)}</h3>")
            elif o[0] == "fig": h.append(f'<p class="fg"><img src="durus/mq/{o[1]}.webp" alt="شكل توضيحي من الكتاب" loading="lazy"></p>')
            else:
                m = []
                for t, b, u in o[1]:
                    if t == "": continue
                    if m and (m[-1][1] == b or not t.strip()) and "\0" not in t + m[-1][0]: m[-1][0] += t
                    else: m.append([t, b])
                x = "".join(f"<sup>({num(int(t.strip(chr(0))))})</sup>" if "\0" in t else ("<strong>%s</strong>" if b and t.strip() else "%s") % html.escape(clean(t), 0) for t, b in m)
                x = re.sub(r"\s+([،.:؛؟!»)])", r"\1", re.sub(" +", " ", x)).strip()
                if x: h.append(f"<p>{x}</p>")
        if keep: h.append('<div class="notes">' + "".join(f"<p><b>({num(i)})</b> {html.escape(clean(b), 0)}</p>" for i, b in enumerate(keep, 1)) + "</div>")
        open(f"{out}/mantiq-{q}.html", "w", encoding="utf8").write(re.sub("»(</strong>)?(<strong>)?«", r"»\1 \2«", "\n".join(h)) + "\n")
        a = bare(L["o"] + title).replace(" ", "")
        if a != toc[q - 1]: print("عنوان مختلف", q, title, toc[q - 1])
    from PIL import Image
    for j, n, b, nm in figs:
        x = ds[j - 1][n].get_pixmap(dpi=200, clip=fitz.Rect(b[0] - 2, max(b[1], 50) - 2, b[2] + 2, b[3] + 2))
        Image.frombytes("RGB", (x.width, x.height), x.samples).save(f"{out}/mq/{nm}.webp", quality=72, method=4)
    print("دروس", len(T), "فهرس", len(toc), "أشكال", len(figs), dict(rep)); [print("  بلا هامش:", *z) for z in lost]
    return TT, [sum(L["v"] == j for L in T) for j in (1, 2, 3, 4)]
if __name__ == "__main__":
    ds = [fitz.open(R + f"kutub/sharh-mantiq-juz{k}.pdf") for k in (1, 2, 3, 4)]
    import pickle; C = sys.argv[1] + "/mq.pkl" if len(sys.argv) > 1 else ""
    if C and os.path.exists(C): P = pickle.load(open(C, "rb"))
    else:
        TT = table(ds)
        with ProcessPoolExecutor(4, initializer=init, initargs=(TT,)) as X: P = {j: (a, t) for j, a, t in X.map(job, (1, 2, 3, 4))}
        if C: pickle.dump(P, open(C, "wb"))
    TI, N = build(P, ds, R + "durus")
    # العناوين إلى data.js
    p = R + "data.js"; s = open(p, encoding="utf8").read()
    les = 'les: ' + json.dumps(["mantiq", "اقرأ الشرح هنا، درسًا درسًا", TI, N], ensure_ascii=False) + ","
    s = re.sub(r'(\{ id: "mantiq",)( les: \[.*?\]\],)? ', lambda m: m[1] + " " + les + " ", s, count=1); open(p, "w", encoding="utf8").write(s)
