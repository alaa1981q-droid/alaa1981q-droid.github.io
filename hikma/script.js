(function () {
  const V = document.currentScript.src.replace(/^[^?]*/, ""), S = SITE, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (s) => esc(s).replace(/&#\d+;|\d/g, (d) => (d.length > 1 ? d : "٠١٢٣٤٥٦٧٨٩"[d]));
  // البحث: بلا تشكيل، والهمزات والتاء المربوطة والياء موحّدة
  const norm = (s) => String(s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  // كتب المكتبة المقروءة هنا تدخل في البحث والأقسام مثل غيرها
  const own = (n, id, title, author, cat, desc, small) => ({ id: "l" + n, n, title, author, by: author, cat, desc, small, href: "#" + id, parts: [["", "", "x"]] });
  const LIB = [own(0, "quran", "القرآن الكريم", "", "علوم القرآن", "المصحف كاملًا", "١١٤ سورة"), ...QURAN.T.map((t, i) => own(i + 1, "t-" + t[0], t[1], t[2], "تفسير", "", ar(t[3]))), ...HADITH.B.map((b, i) => own(i + 10, "hb-" + b[0], b[1], b[2], "حديث", "", b[3])), own(24, "nahj", "نهج البلاغة", "جمع الشريف الرضي", "أدب وشعر", "خطب ورسائل وحكم الإمام علي", "ت ٤٠٦ هـ"), ...AHLAM.B.map((b, i) => own(i + 25, "db-" + b[0], b[1], b[2], "تفسير الأحلام", "تفسير الاحلام والرؤيا", ar(b[3]))), ...HADITH.X.map((b, i) => own(i + 30, "hb-" + b[0], b[1], b[2], b[7], HADITH.libOf(b[0]) === "talaba" ? "طلبه العلم الحوزه " + HADITH.XG[b[4]] : HADITH.libOf(b[0]) === "sadra" ? "صدر المتالهين" : HADITH.XG[b[4]], b[3])), ...[["التوراة", "الأسفار الخمسة", "توراه العهد القديم تكوين خروج لاويين عدد تثنيه"], ["الإنجيل", "الأناجيل الأربعة", "انجيل اناجيل العهد الجديد متى مرقس لوقا يوحنا"]].map((b, i) => own(i + 90, "tawrat", b[0], b[1], "كتب سماوية", b[2] + " الكتاب المقدس", "ترجمة ١٨٦٥"))];
  let all = LIB.concat(S.books, S.samarrai, S.tabatabai, S.haydari, S.dian, S.others);
  // زر «رجوع» أعلى الصفحات: إلى الباب الذي فُتحت منه في قائمة الهاتف، وإلا فإلى الرئيسية
  const PH = matchMedia("(max-width:620px)"); let bab = "";
  const home = (a) => { const q = PH.matches ? bab : ""; a.href = a.dataset.b = "#" + q; a.textContent = "→ رجوع إلى " + (q ? $(`#${q} h2 span`).textContent : "الرئيسية"); };
  const cover = (b) => b.cover ? `<img src="${b.cover}" alt="" loading="lazy">` : jild(b.n ?? [...b.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), esc(b.title), esc(b.author || b.by), b.small);
  $("#soon").hidden = !!S.upload;
  $("#upF button").disabled = !S.upload;

  const file = (k) => !k ? {} : /^https:/.test(k) ? { shop: k } : /^kutub-/.test(k) ? { get: S.gh + k, here: "/hikma/kutub/z/" + k.split("/")[1] } : k[0] === "/" ? { read: k, get: k } : { read: `https://drive.google.com/file/d/${k}/view`, get: `https://drive.google.com/uc?export=download&id=${k}` };
  const count = (b) => { const n = b.parts.length, v = /مجلّد/.test(b.parts[0][0]); return n === 1 ? "" : n === 2 ? (v ? "مجلّدان" : "جزءان") : ar(n) + (v ? " مجلّدات" : " أجزاء"); };

  // المكتبات: كل مكتبة لها عنوان في الرابط، والبحث يشمل الكل
  const LIBS = { maktaba: ["mine", "مكتبة الشيخ"], ukhra: ["others", "مكتبات المؤلفين الآخرين"], samarrai: ["sam", "مكتبة الدكتور فاضل السامرائي"], bahth: ["all", "مكتبة سراج الألباب"], riwaya: ["riw", "ابحث عن رواية"], mawdu: ["mwd", "ابحث عن موضوع"], ahlam: ["hlm", "تفسير الأحلام"], talaba: ["ilm", "مكتبة طلبة العلم"], adiya: ["dua", "الأدعية والزيارات"], sira: ["sir", "السيرة والأخلاق والشعر"], sadra: ["sdr", "مكتبة ملا صدرا"], tabatabai: ["tbt", "مكتبة السيد الطباطبائي"], haydari: ["hyd", "مكتبة السيد كمال الحيدري"] };
  const dec = (x) => { try { return decodeURIComponent(x); } catch (e) { return x; } }, enc = encodeURIComponent;
  // #qism-<قسم> و #m-<مؤلف له مكتبة باسمه>
  const at = (h) => LIBS[h] || (h.startsWith("qism-") ? ["cat", dec(h.slice(5))] : h.startsWith("m-") ? ["auth", dec(h.slice(2))] : null);
  const big = () => { const M = {}; S.others.forEach((b) => (M[b.author] = (M[b.author] || 0) + 1)); return Object.entries(M).filter((x) => x[1] >= S.need); };
  const nB = (n) => n === 0 ? "ينتظر أول كتاب" : n === 1 ? "كتاب واحد" : n === 2 ? "كتابان" : ar(n) + (n < 11 ? " كتب" : " كتابًا");
  let top = "", cat = "الكل", tab = "mine", mode = "b";
  // نوع البحث: كتاب، أو رواية ومصدرها
  const setMode = (m) => { mode = m; document.querySelectorAll("#mode button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m)); $("#q").placeholder = m === "r" ? "اكتب كلمات من الرواية" : m === "t" ? "موضوع، مثل: الصبر" : m === "d" ? "ماذا رأيت في المنام؟" : "اكتب سؤالك أو كتابًا أو آية"; };
  let rT = 0, run = 0;
  const riw = (q) => { clearTimeout(rT); const A = $("#riw"); if (q.length < 3) { HADITH.stop(); A.innerHTML = tab === "riw" ? '<p class="wait">اكتب كلمات من الرواية، مثل: إنما الأعمال بالنيات. يظهر نصها والكتاب والباب والمجلد والصفحة.</p>' : ""; return; } rT = setTimeout(() => HADITH.find($("#q").value, A, async () => { try { const [R, n] = await NAHJ.find(q, norm); return n ? nahjH(R, n) : ""; } catch (e) { return ""; } }), 350); };
  const nahjH = (R, n) => `<h3>في نهج البلاغة: ${n === 1 ? "موضع واحد" : n === 2 ? "موضعان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " مواضع" : " موضعًا")}</h3>` + R.map((r) => `<a href="#${r[0]}"><span>${esc(r[1])}</span><small>${r[2]}، ${esc(r[3])}</small></a>`).join("") + (n > R.length ? `<p class="mid">تظهر أول ${ar(R.length)} موضعًا. اكتب كلمات أكثر لتقليل النتائج.</p>` : "");
  const shelf = (l) => l.map((b) => `<a class="book" href="${b.href || "#k-" + b.id}"><span class="cv">${cover(b)}${/^https:/.test(b.parts[0][2]) ? "<i>تعريف فقط</i>" : ""}</span><b>${esc(b.title)}</b><small>${b.author ? esc(b.author) + "، " : ""}${esc(FUNUN.label(b.cat))}${b.parts[0][2] ? "" : "، قيد الإعداد"}${count(b) ? "، " + count(b) : ""}</small>${b.pd ? `<small>نُشر: ${b.pd}</small>` : ""}</a>`).join("");
  // المذهب: الجعفري ثم غيره، ويظهر العنوانان إذا اجتمعا في الرف. null لما لا مذهب له
  window.SHELF = shelf;
  const mzOf = (b) => { const h = b.href || ""; return h.startsWith("#hb-") ? HADITH.mz(h.slice(4)) : h.startsWith("#t-") ? QURAN.T.find((t) => t[0] === h.slice(3))[4] : S.samarrai.includes(b) ? 0 : S.books.includes(b) || S.tabatabai.includes(b) || S.haydari.includes(b) ? 1 : null; };
  const byMz = (l, t) => { const g = (v) => l.filter((b) => mzOf(b) === v); return HADITH.MZ.every((x) => g(x[0]).length) ? shelf(g(null)) + HADITH.MZ.map(([v, n]) => `<${t}>${n}</${t}>` + shelf(g(v))).join("") : shelf(l); };
  // مكتبة طلبة العلم ومكتبة ملا صدرا: الكتابة في البحث تبحث داخل نصوصها
  const lx = (l) => LIB.filter((b) => b.href.startsWith("#hb-") && HADITH.libOf(b.href.slice(4)) === l), LX = { ilm: "talaba", sdr: "sadra", dua: "adiya", sir: "sira" };
  function draw() {
    FAHM.stop();
    $("#askB").hidden = true;
    const words = norm($("#q").value).split(/\s+/).filter(Boolean);
    $("#nMine").textContent = nB(S.books.filter((b) => b.parts[0][2] && b.cat !== "مقالات").length); document.querySelectorAll("[data-oth]").forEach((e) => (e.hidden = !S.others.length));
    if (tab === "riw" || tab === "mwd" || tab === "hlm") {
      ["cats", "invite", "auth", "sam", "pcat", "none"].forEach((i) => ($("#" + i).hidden = true)); run++; $("#shelf").innerHTML = $("#ayat").innerHTML = $("#kalam").innerHTML = "";
      home($("#lib .back")); HADITH.stop(); clearTimeout(rT); AHLAM.stop(); if (tab === "hlm") { MAWDU.stop(); rT = setTimeout(() => AHLAM.find($("#q").value, $("#riw"), norm), words.length ? 350 : 0); return; } if (tab === "mwd") { rT = setTimeout(() => MAWDU.find($("#q").value, $("#riw"), all.filter((b) => /^#k-/.test(b.href || "#k-")), norm), 350); return; } MAWDU.stop(); return riw(words.join(" "));
    }
    $("#askB").hidden = !!words.length || tab !== "mine"; $("#dua").hidden = !!words.length || tab !== "dua"; ["tal", "sdr", "tbt", "hyd"].forEach((i) => ($("#p" + i).hidden = !!words.length || tab !== (i === "tal" ? "ilm" : i)));
    if (LX[tab]) {
      ["cats", "invite", "auth", "sam", "pcat", "none"].forEach((i) => ($("#" + i).hidden = true)); run++; clearTimeout(rT); HADITH.stop(); MAWDU.stop(); AHLAM.stop(); $("#ayat").innerHTML = $("#kalam").innerHTML = "";
      const l = LX[tab], q = $("#q").value; home($("#lib .back"));
      if (words.join("").length > 1) { $("#shelf").innerHTML = ""; rT = setTimeout(() => HADITH.find(q, $("#riw"), 0, l), 350); return; }
      $("#riw").innerHTML = ""; const L = lx(l); if (l === "adiya" && !$("#dua").innerHTML) HADITH.get("../ilm/adiya.json").then((A) => { $("#dua").innerHTML = `<div class="ch"><a href="#ashhur">أعمال رجب وشعبان ورمضان، يومًا يومًا</a><a href="#musalli-z">مسبحة تسبيح الزهراء</a></div>` + SAWT.duas() + A.map(([g, r, c]) => { const d = `<div class="du">${r.map(([n, a]) => `<a href="${a}">${esc(n)}</a>`).join("")}</div>`; return c ? `<details class="mnj"><summary>${g}<small>${ar(r.length)} مناجاة</small></summary>${d}</details>` : `<h3>${g}</h3>${d}`; }).join(""); }).catch(() => {});
      $("#shelf").innerHTML = HADITH.XG.map((g, i) => { const k = HADITH.X.filter((b) => b[4] === i).map((b) => "#hb-" + b[0]), r = L.filter((b) => k.includes(b.href)); return r.length ? `<h3>${g}</h3>` + byMz(r, "h4") : ""; }).join(""); return;
    }
    clearTimeout(rT); HADITH.stop(); MAWDU.stop(); AHLAM.stop(); $("#riw").innerHTML = "";
    const src = words.length || tab === "all" ? all : tab === "mine" ? S.books : tab === "sam" ? S.samarrai : tab === "tbt" ? S.tabatabai : tab === "hyd" ? S.haydari : tab === "cat" ? S.others.concat(all.filter((b) => !S.others.includes(b))).filter((b) => b.cat === top) : tab === "auth" ? S.others.filter((b) => b.author === top) : S.others;
    const cats = ["الكل", ...["مقالات", ...S.cats].filter((c) => src.some((b) => b.cat === c))];
    $("#cats").hidden = !src.length || tab === "cat";
    $("#invite").hidden = $("#auth").hidden = !!words.length || tab !== "others";
    const G = big(); if (tab === "others") { document.querySelectorAll("#auth .own").forEach((e) => e.remove()); $("#auth").insertAdjacentHTML("beforeend", G.map(([a, n]) => `<a class="own" href="#m-${enc(a)}"><small>مكتبة</small><b>${esc(a)}</b><em>${nB(n)}</em></a>`).join("")); }
    $("#sam").hidden = !!words.length || tab !== "sam";
    $("#pcat").hidden = !!words.length || tab !== "cat"; if (tab === "cat") $("#pcat").firstElementChild.textContent = src.length ? "عندك كتاب في هذا العلم؟ ارفعه، وبعد موافقة الإدارة يظهر هنا." : "هذه المكتبة تنتظر أول كتاب. ارفع كتابك، وبعد موافقة الإدارة يظهر هنا.";
    const up = tab === "auth"; $("#lib .back").href = up ? "#ukhra" : "#aqsam"; $("#lib .back").textContent = up ? "→ رجوع إلى مكتبات المؤلفين" : "→ رجوع إلى المكتبات"; if (!up && tab !== "cat") home($("#lib .back"));
    $("#cats").innerHTML = cats.map((c) => `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${c === "مقالات" ? "المقالات" : esc(FUNUN.label(c))}</button>`).join("");
    const list = src.filter((b) => {
      const t = norm([b.title, b.by, b.cat, b.desc, ...b.parts.map((p) => p[0])].join(" "));
      return (cat === "الكل" || b.cat === cat) && words.every((w) => t.includes(w));
    });
    const row = shelf, kh = words.length && words.join("").length > 2 && cat === "الكل" ? MUNAJA.find(words, norm) : [];
    // مكتبة الشيخ: الكتب الدينية والفكرية، ثم المقالات، ثم القصص
    const tale = (b) => b.cat === "قصص وروايات", maq = (b) => b.cat === "مقالات";
    const some = list.filter((b) => !G.some((x) => x[0] === b.author));
    $("#shelf").innerHTML = tab === "mine" && !words.length ? [["الكتب الدينية والفكرية", list.filter((b) => !tale(b) && !maq(b))], ["مقالات", list.filter(maq)], ["القصص", list.filter(tale)]].map(([h, l]) => l.length ? `<h3>${h}</h3>` + row(l) : "").join("") + (cat === "الكل" ? MUNAJA.list(MUNAJA.all()) : "")
      : tab === "others" && !words.length ? (some.length ? "<h2>كتب متفرقة</h2>" + S.cats.map((c) => { const l = some.filter((b) => b.cat === c); return l.length ? `<h3>${esc(FUNUN.label(c))}</h3>` + row(l) : ""; }).join("") : "") : (tab === "cat" && !words.length ? byMz(list, "h3") : row(list)) + MUNAJA.list(kh);
    if (words.length && !list.length && cat === "الكل") $("#cats").hidden = true; $("#noF").innerHTML = ""; $("#none").hidden = !!(list.length + kh.length) || !words.length;
    ayat(words.join(" "), list.length + kh.length, list.some((b) => norm(b.title).includes(words.join(" "))));
  }
  // الكتابة في الواجهة تصغّر القاعة، فتظهر النتائج تحت البحث مباشرة
  const MH = { b: "bahth", r: "riwaya", t: "mawdu", d: "ahlam" };
  const lib = () => { if (document.body.dataset.at === "gate") location.hash = MH[mode]; };
  $("#mode").onclick = (e) => { const m = e.target.dataset.m; if (!m || m === mode) return; setMode(m); if (document.body.dataset.at === "lib") location.hash = MH[m]; $("#q").focus(); };
  $("#hbF").onsubmit = (e) => { e.preventDefault(); const v = e.target.querySelector("input").value.trim(); if (!v) return; const l = HADITH.libOf(e.target.dataset.k); HADITH.only(e.target.dataset.k); $("#q").value = v; keepQ = !!l; if (l && from === l) from = ""; location.hash = l || "riwaya"; };
  $("#q").oninput = () => { if (norm($("#q").value).trim() === "اداره المكتبه") { $("#q").value = ""; $("#q").blur(); location.hash = "#idara"; return; } cat = "الكل"; draw(); lib(); };
  $("#find").onsubmit = (e) => { e.preventDefault(); $("#q").blur(); lib(); };
  // البحث نفسه يشمل آيات القرآن وأسماء السور
  function ayat(q, books, title) {
    const me = ++run, A = $("#ayat"), K = $("#kalam"); A.innerHTML = K.innerHTML = "";
    if (q.length < 3) return;
    setTimeout(async () => {
      if (me !== run) return;
      try {
        let [R, n] = await QURAN.find(q, norm); const raw = $("#q").value, W = q.split(" ").length, F = FAHM.words(raw).join(" ");
        if (me !== run) return;
        // البحث الذكي: لا يظهر لنص آية مكتوب، ولا لعنوان كتاب من كلمتين فأكثر
        const f = (W > 2 && n) || (W > 1 && title) ? 0 : await FAHM.show(raw).catch(() => 0);
        if (me !== run) return;
        if (f) $("#none").hidden = true;
        else if (!books && !R.length && F.length > 2) { if (F !== q) { [R, n] = await QURAN.find(F, norm); if (me !== run) return; } $("#noF").innerHTML = `<button class="btn gold" data-go="r">ابحث عنه في الروايات</button> <button class="btn" data-go="t">ابحث عنه موضوعًا</button>`; $("#noF").dataset.f = F; }
        if (R.length) $("#none").hidden = true;
        if (R.length) A.innerHTML = `<h3>في القرآن الكريم${n ? `: ${n === 1 ? "آية واحدة" : n === 2 ? "آيتان" : ar(n) + (n < 11 ? " آيات" : " آية")}` : ""}</h3>` + R.map((r) => r[1] ? `<a href="#q-${r[0]}-${r[1]}"><span class="mus">${esc(r[2])}</span><small>سورة ${esc(r[3])}، الآية ${ar(r[1])}</small></a>` : `<a href="#q-${r[0]}"><b>${esc(r[2])}</b></a>`).join("") + (n > 40 ? `<p class="mid">تظهر أول ${ar(40)} آية. اكتب كلمات أكثر لتقليل النتائج.</p>` : "");
      } catch (e) {}
      // ثم نهج البلاغة: ملفاته أكبر، فلا يؤخّر الآيات
      try {
        const [R, n] = await NAHJ.find(q, norm);
        if (me !== run || !n) return;
        $("#none").hidden = true;
        K.innerHTML = nahjH(R, n);
      } catch (e) {}
    }, 220);
  }
  const aqsam = () => FUNUN.draw($("#aq"), all, nB);
  $("#nq").oninput = () => NAHJ.list(norm);
  $("#nT").onclick = (e) => { const b = e.target.closest("button"); if (b) { NAHJ.tab(b.dataset.k); NAHJ.list(norm); } };
  $("#sq").oninput = () => QURAN.list(norm);
  $("#tq").oninput = () => QURAN.look($("#tq").value, $("#tqR"), norm);
  $("#riw").addEventListener("click", (e) => { const w = e.target.dataset.dw; if (w) { $("#q").value = w; draw(); } });
  $("#cats").onclick = (e) => { const c = e.target.dataset.cat; if (c) { cat = c; draw(); const y = $("#shelf").getBoundingClientRect().top; if (PH.matches && c !== "الكل" && y > innerHeight * 0.6) scrollTo({ top: y + scrollY - 90, behavior: "smooth" }); } };
  $("#noF").onclick = (e) => { const g = e.target.dataset.go; if (g) FAHM.go($("#noF").dataset.f, g); };
  FAHM.go = (w, m = "t") => { $("#q").value = w; keepQ = true; from = null; location.hash = MH[m]; scrollTo(0, 0); };
  $("#clear").onclick = () => { $("#q").value = ""; cat = "الكل"; draw(); };
  draw();

  // عناوين الدروس. الكتاب ذو المجلّدات: كل مجلّد قائمة تنفتح
  const lesL = (b) => { const [k, , L, N, P] = b.les, on = +(((MUTAA.last(k) || {}).h || "").match(/-(\d+)/) || [0, 1])[1], g = (a, z) => `<div class="dr drs">${L.slice(a, z).map((t, i) => `<a href="#${k}-${a + i + 1}">${ar(a + i + 1)}. ${esc(t)}</a>`).join("")}</div>`; let a = 0; return N ? N.map((n, i) => { const z = a + n, h = `<details class="mnj"${on > a && on <= z ? " open" : ""}><summary>${P ? P[i] : b.parts[i][0]}<small>${n === 1 ? `الدرس ${ar(z)}` : `الدروس ${ar(a + 1)}–${ar(z)}`}</small></summary>${g(a, z)}</details>`; a = z; return h; }).join("") : g(0); };
  function book(b) {
    $("#book").innerHTML = `<div class="bk">${cover(b)}<div><h2>${esc(b.title)}</h2><p class="by">${esc(b.by)}</p>${/^https:/.test(b.parts[0][2]) ? '<p class="tr">تعريف فقط: حقوق هذا الكتاب محفوظة، فلا يُقرأ هنا.</p>' : ""}<p>${esc(b.desc)}</p></div></div>
      <ul class="parts">${b.parts.map((p) => { const f = file(p[2]); return `<li><div><b>${ar(p[0])}</b><small>${ar(p[1])}</small></div>${f.get || f.shop ? "<span>" : ""}${f.shop ? `<a class="btn gold" href="${f.shop}" target="_blank" rel="noopener">${/google/.test(f.shop) ? "ابحث عنه في گوگل" : "اطلبه من الناشر"}</a></span></li>` : ""}${f.shop ? "" : !f.get ? "</li>" : `${f.read ? `<a class="btn gold" href="${f.read}" target="_blank" rel="noopener">اقرأ</a>` : ""}<a class="btn${f.read ? "" : " gold"}" href="${f.get}"${p[2][0] === "/" ? " download" : ' target="_blank" rel="noopener"'}>حمّل</a></span></li>`}`; }).join("")}</ul>${b.les ? `<h3 class="rh">${b.les[1]}</h3>${MUTAA.last(b.les[0]) ? `<p class="on2">${MUTAA.goOn(MUTAA.last(b.les[0]))}<small>${esc(MUTAA.last(b.les[0]).s)}</small></p>` : ""}${lesL(b)}` : ""}${TAF.data(b, count(b))}`;
    TAF.klam(b);
    // كتاب الزائر: زر «اقرأ» يظهر متى وصلت نسخته إلى الموقع (tools/qiraa.mjs)
    const { here } = file(b.parts[0][2]), dl = $("#book .parts a");
    if (here) fetch(here, { method: "HEAD" }).then((r) => { if (r.ok) { dl.classList.remove("gold"); dl.insertAdjacentHTML("beforebegin", `<a class="btn gold" href="${here}" target="_blank" rel="noopener">اقرأ</a>`); } }).catch(() => {});
  }
  // دروس الشيخ المكتوبة: ‎#aqida-3‎ و‎#tafsir-5‎ (الروابط نفسها التي كانت في موقعه القديم، وتستعملها صفحة الأهل في جنّتي)
  const lesson = (x) => { const m = x.match(/^(aqida|tafsir|mantiq|nafs|afkar)-(\d+)$/), b = m && S.books.find((y) => y.les && y.les[0] === m[1]); return b && b.les[2][m[2] - 1] ? [b, +m[2]] : null; };
  async function durs(b, i) {
    const [k, , L] = b.les, A = $("#nD"), go = (n, t) => L[n - 1] ? `<a class="btn" href="#${k}-${n}">${t}</a>` : "<span></span>";
    $("#dB2").href = "#k-" + b.id; A.innerHTML = `<h2>${esc(L[i - 1])}</h2><h3>${b.cat === "مقالات" ? esc(b.by) : `${esc(b.title)}، ${k === "aqida" ? "الفصل" : "الدرس"} ${ar(i)}`}</h3><div id="dX"><p class="wait">جارٍ التحميل…</p></div><div class="pn">${go(i - 1, "السابق")}${go(i + 1, "التالي")}</div>`;
    try { const x = await fetch(`durus/${k}-${i}.html${V}`); if (!x.ok) throw 0; const t = await x.text(); if (location.hash === `#${k}-${i}`) $("#dX").innerHTML = t; } catch (e) { $("#dX").innerHTML = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت.</p>'; }
  }
  $("#uCat").innerHTML = '<option value="">اختر القسم</option>' + FUNUN.options("", "<option>قسم آخر</option>");

  // القائمة في الهاتف
  const menu = (on) => { document.body.classList.toggle("mn", !!on); $("#mnB").setAttribute("aria-expanded", !!on); $("#mnB").textContent = on ? "إغلاق" : "القائمة"; };
  // في الهاتف قائمة واحدة هي الواجهة نفسها، فالزر يرجع إليها
  $("#mnB").onclick = () => (PH.matches ? (location.hash = "") : menu(!document.body.classList.contains("mn")));
  document.addEventListener("click", (e) => { if (!e.target.closest("#bar")) menu(0); });
  $("#menu").onclick = (e) => { if (e.target.closest("a")) menu(0); };
  // أقسام الواجهة تحت البحث
  const DAY = [[2, 269], [39, 9], [20, 114], [58, 11], [16, 125], [13, 28], [94, 6], [49, 13], [3, 159], [2, 153], [17, 23], [41, 34], [65, 3], [31, 12], [16, 90], [39, 53], [2, 186], [59, 18], [29, 69], [14, 7], [4, 58]];
  function dar() {
    $("#aqH").innerHTML = S.cats.map((c) => [c, all.filter((b) => b.cat === c).length]).filter((x) => x[1]).map(([c, n]) => `<a href="#qism-${enc(c)}"><b>${esc(FUNUN.label(c))}</b><small>${nB(n)}</small></a>`).join("");
    TAF.home($("#qH")); FIHRIS.fresh(all, S);
    if (dar.on) return; dar.on = 1;
    $("#raff").innerHTML = [0, 10, 16, 1, 24, 20, 3, 17, 11, 7].map((n) => LIB.find((b) => b.n === n)).map((b) => `<a class="book" href="${b.href}">${cover(b)}</a>`).join("");
    document.querySelector(".how").onclick = (e) => { const a = e.target.closest("a"); if (a.dataset.word) setTimeout(() => { $("#sq").value = a.dataset.word; QURAN.list(norm); }, 60); if (a.dataset.try) setTimeout(() => { $("#q").value = a.dataset.try; draw(); }, 60); };
    const d = DAY[Math.floor((Date.now() + 108e5) / 864e5) % DAY.length], D = $("#day");
    fetch("quran/q.json" + V).then((r) => r.json()).then((q) => { const s = q.s[d[0] - 1]; D.querySelector("p").textContent = s.a[d[1] - 1]; const a = D.querySelector("a"); a.href = `#q-${d[0]}-${d[1]}`; a.textContent = `سورة ${s.n}، الآية ${ar(d[1])}: اقرأ تفسيرها`; D.hidden = false; $("#dayI").onclick = (e) => MUTAA.card({ t: s.a[d[1] - 1], s: `سورة ${s.n}، الآية ${ar(d[1])}`, q: 1 }, e.target); }).catch(() => {});
  }
  // الباب في الهاتف نافذة: زر ✕ أو لمسة خارجها أو زر الرجوع يسدّها
  let overGate = false;
  document.querySelectorAll("[data-v=bab] h2").forEach((e) => { const t = e.textContent; e.innerHTML = `<span>${t}</span>${PH.matches ? '<button type="button" class="bx" aria-label="إغلاق">✕</button>' : ""}`; });
  $("main[data-v=bab]").onclick = (e) => { if (PH.matches && (e.target === e.currentTarget || e.target.closest(".bx"))) { if (overGate) history.back(); else location.hash = ""; } };
  if (PH.matches) { $("#bab-quran").append($("#day")); $("#bab-about").append($("#fresh")); }
  // الصفحات بعنوان الرابط، فزر الرجوع في الهاتف يعمل خطوة خطوة
  let keepQ = false; const TT = document.title; let was = "", from = null; const Y = {};
  function show() {
    const h = location.hash.slice(1), b = h.startsWith("k-") && all.find((x) => x.id === h.slice(2));
    const sr = h.match(/^q-(\d+)(?:-(\d+))?$/), tk = h.match(/^t-(\w+)$/), ok = sr && sr[1] > 0 && sr[1] < 115, ni = h.match(/^n-([mkrh])-(\d+)$/), hb = h.match(/^hb-(\w+?)(?:-(\d+))?$/), hr = h.match(/^h-(\w+)-(\d+)(?:-(\d+))?$/), hk = (x) => x && HADITH.has(x[1]), db = h.match(/^db-(\w+)$/), wr = h.match(/^w-([A-Z]{3})(?:-(\d+))?(?:-(\d+))?$/), di = h.match(/^d-(\w+?)-(\d+)(?:-(\d+))?$/), dk = (x) => x && AHLAM.has(x[1]);
    const ls = lesson(h), bb = /^bab-\w+$/.test(h) && document.getElementById(h), v = bb ? "bab" : b ? "book" : ls ? "durs" : ok ? "sura" : h === "quran" || tk ? "quran" : h === "tawrat" ? "tawrat" : wr && TAWRAT.has(wr[1]) ? "wread" : dk(db) ? "dbook" : dk(di) ? "ditem" : hk(hb) ? "hbook" : hk(hr) ? "hread" : h === "hadith" ? "hadith" : ni ? "nitem" : h === "nahj" ? "nahj" : ["aqsam", "muallifun", "rasil", "idara", "raha", "mahfuz", "kalima", "taqwim"].includes(h) ? h : h === "khatma" || h === "hifz" ? "wird" : MUSALLI.has(h) ? "musalli" : ASHHUR.has(h) ? "ashhur" : MUNAJA.has(h) ? "khatira" : MAJLIS.up(h) ? "minbar" : MAJLIS.has(h) || h.startsWith("minbar-") ? "majlis" : h === "tafasir" ? "tafasir" : QURAN.isFull(h) ? "tfull" : at(h) ? "lib" : h === "raf" ? "up" : "gate";
    if (was) Y[was] = scrollY;
    if (b) { book(b); $("#bk").href = "#" + (from && at(from) ? from : S.samarrai.includes(b) ? "samarrai" : S.tabatabai.includes(b) ? "tabatabai" : S.haydari.includes(b) ? "haydari" : S.dian.includes(b) ? "tawrat" : S.others.includes(b) ? "ukhra" : "maktaba"); }
    // دخول مكتبة أو الرجوع إلى الواجهة يبدأ من جديد، والرجوع من كتاب يبقي البحث كما هو
    if (v === "gate" || (v === "lib" && h !== from)) {
      if (!Object.values(MH).includes(h) && !keepQ) $("#q").value = ""; keepQ = false;
      if (h !== "") setMode(h === "riwaya" ? "r" : h === "mawdu" ? "t" : h === "ahlam" ? "d" : "b"); else setMode(mode); // الواجهة تبقي آخر اختيار
      if (LX[(at(h) || [])[0]]) $("#q").placeholder = "ابحث داخل كتب هذه المكتبة";
      cat = "الكل"; [tab, top] = v === "lib" ? at(h) : ["all", ""]; draw();
    }
    if (v === "quran") { if (was !== "sura") $("#sq").value = ""; QURAN.pick(tk ? tk[1] : ""); QURAN.list(norm); }
    if (v === "tawrat") { if (was !== "wread") $("#wq").value = ""; TAWRAT.find(); }
    if (v === "nahj") { if (was !== "nitem") $("#nq").value = ""; NAHJ.list(norm); }
    if (v !== "sura") QURAN.shut();
    if (v === "lib" || v === "gate") { from = h; $("#ttl").textContent = v === "lib" ? (at(h)[0] === "cat" ? FUNUN.name(at(h)[1]) : at(h)[1]) : "سراج الألباب"; }
    if (v === "aqsam") aqsam();
    if (v === "muallifun" && was !== v) FIHRIS.open(all, norm);
    if (v === "hbook") FIHRIS.dl(hb[2] ? "" : hb[1], $("#hbD")); else FIHRIS.dl(v === "quran" && tk ? tk[1] : "", $("#tfD"));
    MUTAA.show(v);
    if (v === "khatira") MUNAJA.open(h);
    if (v === "rasil") TAF.open();
    if (v === "taqwim") TAQWIM.open();
    if (v === "wird") WIRD.open(h);
    if (v === "musalli") MUSALLI.open(h);
    if (v === "ashhur") ASHHUR.open(h);
    if (v === "idara") IDARA.open();
    MAJLIS.leave(v); if (v === "majlis") MAJLIS.open(h);
    document.querySelectorAll("[data-v]").forEach((e) => (e.hidden = !e.dataset.v.split(" ").includes(v)));
    document.body.dataset.at = v; menu(0);
    const xl = (hb || hr) && HADITH.libOf((hb || hr)[1]), vv = xl || v;
    document.querySelectorAll("#menu a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.n.split(" ").some((x) => x === vv || x === h) || (v === "book" && a.hash === $("#bk").hash)));
    // باب من قائمة الهاتف: صفحته، وما يُفتح منه يرجع إليه
    if (bb) { document.querySelectorAll('[data-v=bab]>section').forEach((e) => (e.hidden = e !== bb)); bab = h; } else if (v === "gate") bab = "";
    if (bb) { $("#ttl").textContent = "سراج الألباب"; $("#q").value = ""; if (was !== "gate") MUTAA.show("gate"); else overGate = true; }
    if (v !== "gate" && !bb) overGate = false;
    const bk = !bb && document.querySelector(`main[data-v~="${v}"]:not(#dar) .back`);
    if (bk && (bk.getAttribute("href") === "#" || bk.getAttribute("href") === bk.dataset.b)) home(bk);
    if (v === "gate" || bb) dar();
    if (v !== "minbar") document.title = v === "gate" ? TT : (bb ? bb.querySelector("h2 span").textContent + " — " : ls ? ls[0].les[2][ls[1] - 1] + " — " : b ? b.title + " — " : v === "nahj" ? "نهج البلاغة — " : v === "tfull" ? "تفسير السورة كاملة — " : v === "tawrat" ? "كتب الأديان الأخرى — " : v === "khatira" ? MUNAJA.has(h).title + " — " : v === "wird" ? (h === "hifz" ? "حفظ القرآن — " : "ختمة القرآن — ") : v === "musalli" ? MUSALLI.title(h) + " — " : v === "ashhur" ? ASHHUR.title(h) + " — " : v === "majlis" ? MAJLIS.title(h) + " — " : v === "kalima" ? "كلمة الشيخ — " : v === "muallifun" ? "فهرس المؤلفين — " : v === "taqwim" ? "التاريخ الهجري والمناسبات — " : v === "hadith" || (v === "hbook" && !HADITH.libOf(hb[1])) ? "كتب الحديث — " : "") + (v === "lib" && h !== "bahth" ? at(h)[1] + " — " : "") + "مكتبة سراج الألباب";
    if (v !== "sura" || was !== "sura") scrollTo(0, was === "book" || ((was === "sura" || ((was === "nitem" || was === "hread" || was === "ditem" || was === "dbook" || was === "wread" || was === "durs") && v !== was) || (was === "hbook" && v === "hadith")) && v !== "gate") ? Y[v] || 0 : 0);
    was = v; if (v === "minbar") MAJLIS.rise(h);
    if (v === "hbook") { if (was !== "hbook") $("#hbF input").value = ""; HADITH.book(hb[1], hb[2] || ""); }
    if (v === "hread") HADITH.read(hr[1], +hr[2], hr[3] === undefined ? -1 : +hr[3]);
    if (v === "wread") TAWRAT.read(wr[1], +wr[2] || 0, +wr[3] || 0);
    if (v === "dbook") AHLAM.book(db[1]);
    if (v === "ditem") AHLAM.item(di[1], +di[2], +di[3] || 0);
    if (ls) durs(...ls);
    if (ni) NAHJ.item(ni[1], +ni[2]);
    if (v === "tfull") QURAN.full(QURAN.isFull(h));
    if (ok) QURAN.sura(+sr[1], +sr[2] || 0);
  }
  // كلمة الشيخ: الصورة تُرسل من الهاتف، أو تُنزّل على الحاسبة
  $("#kalS").onclick = async () => {
    const u = $("#kalI").src, save = () => { const a = document.createElement("a"); a.href = u; a.download = "kalimat-alshaykh.jpg"; a.click(); };
    try { const f = new File([await (await fetch(u)).blob()], "kalimat-alshaykh.jpg", { type: "image/jpeg" }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: "كلمة الشيخ" }); else save(); } catch (e) { if (e.name !== "AbortError") save(); }
  };
  // داخل التطبيق: زر «تحديث» في آخر الواجهة بدل زر التنزيل، وفحص تلقائي عند الرجوع إلى التطبيق (الشيخ: «شنو ينزل بالرابط ينزل عندي»)
  if (window.HikmaApp) {
    $("#appB").remove(); $("#appM").remove(); $("#appL").remove();
    const mine = V.replace(/\D/g, ""); let tm = 0;
    $("#foot [data-khatm]").insertAdjacentHTML("beforebegin", '<button type="button" id="upB"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v5h-5M4 19v-5h5M19.500 10A8 8 0 0 0 5.500 7.500M4.500 14a8 8 0 0 0 14 2.500"/></svg><span>تحديث</span></button><p id="upM" role="status" hidden></p>');
    // رقم آخر إصدار من ملف خارج مجلد المكتبة، فلا تأتي نسخته المخزونة في الهاتف أبدًا. kitab.js يكتبه
    const last = async () => { const c = new AbortController(); setTimeout(() => c.abort(), 12e3); const r = await fetch("/hikma-v.txt?c=" + Date.now(), { cache: "no-store", signal: c.signal }), t = (await r.text()).trim(); if (!r.ok || !/^\d+$/.test(t)) throw 0; return t; };
    const bring = window.HKFULL; // في index.html: ينزّل الإصدار كاملًا ويتأكد من كل ملف
    const load = (u) => location.replace(u + location.hash);
    const say = (x) => { const M = $("#upM"); M.textContent = x; M.hidden = false; clearTimeout(tm); tm = setTimeout(() => (M.hidden = true), 4500); };
    $("#upB").onclick = async () => {
      if (!navigator.onLine) return say("لا يوجد إنترنت. اتصل بالإنترنت ثم المس «تحديث».");
      const B = $("#upB"); B.classList.add("on"); say("جارٍ البحث عن الجديد…");
      try { const v = await last(); if (+v > +mine) { say("وصل إصدار جديد، يُفتح الآن…"); return load(ready || (await bring(v))); } say(`عندك آخر إصدار: ${ar(mine)}`); } catch (e) { say("الإنترنت ضعيف الآن، ولم يكتمل الفحص. حاول بعد قليل."); }
      B.classList.remove("on");
    };
    // فحص تلقائي: بعد الفتح، وعند الرجوع إلى التطبيق، وكل دقيقة ما دام مفتوحًا، وكل عشر ثوانٍ إذا فشل الإنترنت.
    // الجديد يُفتح فورًا في الواجهة؛ ومن يقرأ أو يرفع كتابًا لا تُقطع صفحته، بل يُفتح عند رجوعه إلى الواجهة
    let ready = "", work = false, wait = 0;
    const calm = () => !window.HKBUSY && !document.body.classList.contains("plon") && (Date.now() - born < 15e3 && document.body.dataset.at !== "up" || document.body.dataset.at === "gate" && !$("#q").value), born = Date.now();
    const open = () => { if (ready && calm()) load(ready); };
    const auto = async () => {
      if (document.hidden || work) return;
      clearTimeout(wait); work = true; let s = 6e4;
      try { if (!ready) { const v = await last(); if (+v > +mine) ready = await bring(v); } open(); } catch (e) { s = 1e4; }
      work = false; wait = setTimeout(auto, s);
    };
    setTimeout(auto, 1000); addEventListener("online", auto); addEventListener("hashchange", () => setTimeout(open, 50));
    addEventListener("visibilitychange", auto);
  }
  addEventListener("hashchange", show);
  show();
  // صفحة الرفع
  const f = $("#upF"), MAX = 10, tooBig = (x) => x.size > MAX * 1048576 ? `حجم الملف ${ar((Math.ceil(x.size / 104857.6) / 10).toFixed(1))} ميغابايت، والحد الأعلى ${ar(MAX)} ميغابايت. صغّر حجم الملف، أو قسّم الكتاب إلى أجزاء وأرسل كل جزء وحده.` : "";
  $("#pcat a").onclick = () => { f.cat.value = S.cats.includes(top) ? top : ""; }; // يصل إلى النموذج والقسم مختار
  f.who.forEach((r) => (r.onchange = () => { $("#uAl").textContent = f.who.value === "me" ? "اسمك كما يُكتب على الكتاب" : "اسم المؤلف"; $("#uHq").hidden = f.who.value === "me"; }));
  f.pdf.onchange = () => { const x = f.pdf.files[0]; $("#uFn").textContent = x ? x.name + " — " + ar((x.size / 1048576).toFixed(1)) + " ميغابايت" : "اضغط لاختيار ملف PDF"; say(x ? tooBig(x) : ""); };
  const call = (o) => fetch(S.upload, { method: "POST", body: JSON.stringify(o) }).then((r) => r.json());
  // كل جزء يُعاد إرساله ثلاث مرات إذا انقطع الإنترنت
  const again = async (o) => { for (let i = 0; ; i++) try { return await call(o); } catch (e) { if (i > 1) throw e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); } };
  const b64 = (x) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(x); });
  const TK = "hikma_sent", sent = () => { try { return JSON.parse(localStorage.getItem(TK)) || []; } catch (e) { return []; } };
  const say = (t) => { $("#uMsg").textContent = t; $("#uMsg").className = t[0] === "✅" ? "good" : ""; };
  let busy = false;
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || !S.upload) return;
    const x = f.pdf.files[0];
    const err = !f.author.value.trim() ? "اكتب اسم المؤلف." : !f.title.value.trim() ? "اكتب عنوان الكتاب." : !f.cat.value ? "اختر قسم الكتاب." : !x ? "اختر ملف الكتاب." : !/\.pdf$/i.test(x.name) ? "الملف يجب أن يكون PDF." : tooBig(x) ? tooBig(x) : !f.ok.checked ? "أكّد أن الكتاب مسموح بنشره." : "";
    if (err) return say(err);
    const btn = $("#upF button"), old = btn.textContent;
    busy = btn.disabled = true; say("");
    const W = { full: "المكتبة مشغولة الآن بمراجعة كتب كثيرة. أعد المحاولة غدًا.", size: "حجم الملف غير مناسب.", pdf: "هذا الملف ليس كتاب PDF صحيحًا." };
    try {
      btn.textContent = "جارٍ الإرسال…";
      const n = await call({ a: "new", author: f.author.value, title: f.title.value, cat: f.cat.value, desc: f.desc.value, me: f.who.value === "me", size: x.size, ok: true });
      if (n.er) throw n;
      const N = Math.ceil(x.size / n.part);
      for (let i = 0; i < N; i++) {
        const r = await again({ a: "part", id: n.id, t: n.t, i, d: await b64(x.slice(i * n.part, (i + 1) * n.part)) });
        if (r.er) throw r;
        btn.textContent = `جارٍ الإرسال… ${ar(Math.round((i + 1) / N * 95))}٪`;
      }
      const r = await call({ a: "end", id: n.id, t: n.t });
      if (r.er) throw r;
      localStorage.setItem(TK, JSON.stringify([...sent(), n.t].slice(-50)));
      f.reset(); f.pdf.onchange(); f.who[0].onchange();
      say("✅ وصل كتابك إلى إدارة المكتبة. ترى هنا نتيجة المراجعة.");
      mine();
    } catch (r) { say(W[r.er] || "لم يكتمل الإرسال. تأكد من الإنترنت ثم أعد المحاولة."); }
    btn.textContent = old; busy = btn.disabled = false;
  };
  async function mine() {
    if (!S.upload || !sent().length) return;
    try {
      const r = await call({ a: "mine", t: sent() });
      if (r.b && r.b.length) $("#mine").innerHTML = "<b>كتبك المرسلة</b>" + r.b.map((b) => `<p>${esc(b.title)}: ${{ wait: "بانتظار المراجعة", ok: "✅ نُشر في المكتبة", back: "أُرجِع إليك" + (b.note ? "، والملاحظة: " + esc(b.note) : ""), no: "لم يُقبل" }[b.st] || ""}</p>`).join("");
    } catch (e) {}
  }
  mine();

  // كتب الزوار الموافق عليها: النسخة المحفوظة أولًا ثم الجديدة
  const OT = "hikma_others";
  // تاريخ النشر تكتبه الإدارة تلقائيًا بآخر النبذة: ⟦2026-12-28⟧ (idara.js). الأحدث أولًا
  const pd = (b) => (b.desc.match(/⟦(\d{4}-\d\d-\d\d)⟧$/) || [0, S.dates[b.id] || ""])[1];
  const day = (d) => (d ? new Date(d).toLocaleDateString("ar-IQ", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");
  const put = (L) => {
    S.others = L.filter((b) => !(S.hide || []).includes(b.id) && /^(kutub-\d+\/\w+\.pdf|[\w-]{10,80})$/.test(b.f) && /^\w+$/.test(b.id)).sort((a, b) => pd(b).localeCompare(pd(a))).map((b) => ({ pd: day(pd(b)), id: "z" + b.id, title: b.title, author: b.author, by: "تأليف " + b.author, cat: b.cat, desc: b.desc.replace(/\s*⟦.*$/, ""), parts: [["الكتاب كاملًا", "ملف PDF", b.f]] }));
    S.others.forEach((b) => { if (!S.cats.includes(b.cat)) S.cats.push(b.cat); });
    all = LIB.concat(S.books, S.samarrai, S.tabatabai, S.haydari, S.dian, S.others); draw(); if (document.body.dataset.at === "aqsam") aqsam(); if (document.body.dataset.at === "gate") FIHRIS.fresh(all, S);
    if (location.hash.startsWith("#k-z") && document.body.dataset.at !== "book") show();
  };
  if (S.upload) {
    try { put(JSON.parse(localStorage.getItem(OT)) || []); } catch (e) {}
    const pull = () => fetch(S.upload).then((r) => r.json()).then((r) => { if (r.b) { localStorage.setItem(OT, JSON.stringify(r.b)); put(r.b); } TAF.got(r.c); TAQWIM.got(r.c); }).catch(() => {});
    pull(); addEventListener("hikma-list", pull); // بعد أي قرار من الإدارة
  }
})();
