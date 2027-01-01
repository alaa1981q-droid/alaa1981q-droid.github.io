// تفاعل الزائر: الاقتباس مع المصدر، وبيانات الكتاب، والتعليقات والأسئلة والاقتراحات
(function () {
  const $ = (s) => document.querySelector(s), HOME = "https://alaa1981q-droid.github.io/hikma/";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const copy = (t, b) => { const old = b.dataset.old || (b.dataset.old = b.textContent); navigator.clipboard.writeText(t).then(() => { b.textContent = "✓ نُسخ"; }, () => { b.textContent = "تعذّر النسخ"; }).then(() => setTimeout(() => { b.textContent = old; if (b.id === "cite") b.hidden = true; }, 1400)); };

  /* الاقتباس: يحدد القارئ أي نص في صفحات القراءة، فيظهر زر ينسخه مع مصدره */
  const TXT = (e) => (e ? e.textContent.trim() : "");
  function source(box, r) {
    const el = (n) => (n.nodeType === 1 ? n : n.parentElement);
    if (box.id === "sura") {
      const A = [...box.querySelectorAll(".mus a")].filter((a) => r.intersectsNode(a)).map((a) => TXT(a.querySelector(".no")).slice(1));
      return A.length ? TXT(box.querySelector("h2")) + (A.length > 1 ? `، الآيات ${A[0]} إلى ${A[A.length - 1]}` : `، الآية ${A[0]}`) : "";
    }
    if (box.id === "tfB") { const k = $("#tfC [data-tf][aria-pressed=true]"), t = k && QURAN.T.find((x) => x[0] === k.dataset.tf); return t ? `${t[1]}، ${t[2]}، ${TXT($("#tfT"))}` : ""; }
    if (box.id === "dI" || box.id === "wT") return TXT(box.querySelector("h3")) + "، " + TXT(box.querySelector("h2"));
    if (box.id === "tS") { const t = el(r.startContainer).closest(".tsu"); return `${TXT(box.querySelector("h3"))}، ${TXT(box.querySelector("h2"))}${t ? "، الآية " + String(t.dataset.a).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : ""}`; }
    if (box.id === "nD") return TXT(box.querySelector("h3")) + "، " + TXT(box.querySelector("h2"));
    if (box.id === "as") { const d = el(r.startContainer).closest(".mqt"); return d ? `${TXT(d.querySelector("summary"))}، ${TXT(d.querySelector("a")).replace(/^المصدر: /, "")}` : ""; }
    if (box.id === "nI") return "نهج البلاغة، " + TXT(box.querySelector("h2"));
    let p = el(r.startContainer).closest("#hT > *"), g = ""; while (p && !g) { if (p.className === "pg") g = TXT(p).replace(/\D*([٠-٩]+).*/, "$1"); p = p.previousElementSibling; }
    const h = TXT(box.querySelector("h3")).replace(/[٠-٩]+$/, (x) => g || x), i = h.lastIndexOf("، ج "), b = TXT(box.querySelector("h2"));
    return i < 0 ? h : h.slice(0, i) + "، " + b + h.slice(i);
  }
  let pick = null, wait = 0, wd = ""; const C = $("#cite"), CM = $("#citeM"), CJ = $("#citeJ"); let pj = null;
  document.addEventListener("selectionchange", () => {
    clearTimeout(wait); wait = setTimeout(() => {
      const s = getSelection(), n = s.rangeCount && s.getRangeAt(0).commonAncestorContainer, box = n && (n.nodeType === 1 ? n : n.parentElement).closest("#sura,#tfB,#nI, #dI, #wT,#hT,#tS,#nD,#as");
      const t = String(s).replace(/\u06DD?[٠-٩]*\u06DD[٠-٩]*/g, " ").replace(/\s+/g, " ").trim();
      wd = box && /^\S*[\u0621-\u064A]{2,}\S*$/.test(t) ? t : ""; CM.hidden = !wd; CJ.hidden = true;
      if (!box || t.length < 4) { if (!C.dataset.old || C.textContent === C.dataset.old) C.hidden = true; return; }
      const src = source(box, s.getRangeAt(0)); pick = src && `«${t}»\n[${src}]`; C.hidden = !src;
      // للمجلس تبقى أرقام الآيات بين الآية والآية
      const q = box.id === "sura"; pj = src && { t: q ? String(s).replace(/\s+/g, " ").trim().replace(/\s*\u06DD?[٠-٩]*\u06DD?[٠-٩]*$/, "") : t, s: src, h: location.hash, q: q ? 1 : 0 }; CJ.hidden = !src || !!wd;
    }, 250);
  });
  C.onpointerdown = (e) => e.preventDefault(); // حتى لا يزول التحديد
  C.onclick = () => pick && copy(pick, C); CM.onpointerdown = CJ.onpointerdown = C.onpointerdown; CJ.onclick = () => { CJ.hidden = C.hidden = true; if (pj) MAJLIS.choose(pj); }; CM.onclick = () => { const w = wd; getSelection().removeAllRanges(); CM.hidden = true; if (w) MAANA.open(w); };
  addEventListener("hashchange", () => (C.hidden = CM.hidden = CJ.hidden = true));

  /* بيانات الكتاب وصيغة الإحالة إليه */
  function data(b, n) {
    const who = b.author || b.by.replace(/^(تأليف|إعداد|ترجمة) /, "");
    const ref = `${who}، ${b.title}، مكتبة سراج الألباب، ${HOME}#k-${b.id}`;
    data.ref = ref;
    return `<dl class="inf"><div><dt>${/^إعداد/.test(b.by) ? "إعداد" : /^ترجمة/.test(b.by) ? "ترجمة" : "المؤلف"}</dt><dd>${esc(who)}</dd></div><div><dt>القسم</dt><dd><a href="#qism-${encodeURIComponent(b.cat)}">${esc(b.cat)}</a></dd></div>${b.pd ? `<div><dt>تاريخ النشر في المكتبة</dt><dd>${b.pd}</dd></div>` : ""}${n ? `<div><dt>الأجزاء</dt><dd>${n}</dd></div>` : ""}</dl><button class="btn" id="ref">انسخ بيانات الكتاب للمراجع</button>`;
  }
  $("#book").onclick = (e) => { if (e.target.id === "ref") copy(data.ref, e.target); };

  /* الرسائل: تعمل متى صار برنامج الاستلام يعرفها (القائمة فيها c) */
  const TK = "hikma_sent", mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const call = (o) => fetch(SITE.upload, { method: "POST", body: JSON.stringify(o) }).then((r) => r.json());
  let L = mem("hikma_say"), cur = null;
  // الإبلاغ عن تعليق أو سؤال أو كتاب، وإخفاء ما يكتبه قارئ معيّن (في هذا الجهاز). تطلبه سياسة سوق بلاي لما يكتبه الناس
  const HD = "hikma_hide", who = (m) => (m.n ? "n:" + m.n : "x:" + m.x), hid = () => { const h = mem(HD); return Array.isArray(h) ? h : []; };
  const seen = () => { const h = hid(); return (L || []).filter((m) => isA(m) || !h.includes(who(m))); };
  const rep = (what, m) => `<details class="rp"><summary>إبلاغ${m ? " أو إخفاء" : ""}</summary><div data-what="${esc(what)}"${m ? ` data-who="${esc(who(m))}"` : ""}><span>ما المشكلة؟</span>${["إساءة", "مخالفة حقوق", "معلومات خاصة", "غير صحيح"].map((t) => `<button type="button" data-rp>${t}</button>`).join("")}${m ? `<button type="button" data-hd>${m.n ? "أخفِ كل ما يكتبه هذا القارئ" : "أخفِ هذا الكلام عني"}</button>` : ""}</div></details>`;
  const back = () => { const n = hid().length; return n ? '<button type="button" class="btn" data-un>أظهر ما أخفيته</button>' : ""; };
  const again = () => { const v = document.body.dataset.at; if (v === "rasil") qs(); if (v === "gate") TAF.home($("#qH")); if (v === "book" && cur) klam(cur); };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rp],[data-hd],[data-un]"); if (!b) return;
    if ("un" in b.dataset) { mem(HD, []); return again(); }
    const D = b.parentElement;
    if ("hd" in b.dataset) { mem(HD, [...hid(), D.dataset.who].slice(-200)); return again(); }
    const B = [...D.querySelectorAll("button")]; B.forEach((x) => (x.disabled = true));
    try { const r = await call({ a: "say", k: "i", b: "", n: "بلاغ", x: `بلاغ (${b.textContent}): ${D.dataset.what}`.slice(0, 600) }); if (r.er) throw 0; mem(TK, [...(mem(TK) || []), r.t].slice(-50)); D.innerHTML = '<span role="status">✅ وصل بلاغك، وستراجعه الإدارة.</span>'; }
    catch (x) { B.forEach((x) => (x.disabled = false)); D.querySelector("span").textContent = "تعذّر الإرسال. تأكد من الإنترنت ثم أعد المحاولة."; }
  });
  // الموافقة على شروط النشر قبل أول إرسال، وتبقى محفوظة في الجهاز
  const AG = "hikma_terms", terms = () => `<label class="ok"><input type="checkbox" name="ok"${mem(AG) === 1 ? " checked" : ""}><span>أوافق على <a href="khususiya.html#shurut" target="_blank">شروط النشر</a>.</span></label>`;
  // تعليق الإدارة: نصه في خانة الرد، ولا يكتبها إلا صاحب مفتاح الإدارة، فلا يستطيع زائر أن ينتحله. ولا يظهر اسم زائر فيه «إدارة»
  const ADM = "تعليق الإدارة", isA = (m) => m.k === "c" && m.x === ADM && m.r, nm = (n) => (n && !/[اإأ]د[اآ]ر/.test(n.replace(/[^\u0621-\u064A]|\u0640/g, "")) ? esc(n) : "قارئ");
  const row = (m) => isA(m) ? `<article class="kl adk"><small>✦ ${ADM}</small><p>${esc(m.r)}</p></article>` : `<article class="kl"><small>${nm(m.n)}</small><p>${esc(m.x)}</p>${m.r ? `<p class="rd"><b>جواب المكتبة</b>${esc(m.r)}</p>` : ""}${rep((m.k === "c" ? "تعليق" : "سؤال") + ` «${m.x}»`, m)}</article>`;
  async function send(F, k, b) {
    const M = F.querySelector(".say2"), B = F.querySelector("button.gold"), x = F.x.value.trim();
    M.className = "say2";
    if (x.length < 3) { M.textContent = "اكتب رسالتك أولًا."; return; }
    if (!F.ok.checked) { M.textContent = "وافق على شروط النشر أولًا."; return; }
    mem(AG, 1); B.disabled = true; M.textContent = "";
    try {
      const r = await call({ a: "say", k, b, n: F.n.value, x });
      if (r.er) M.textContent = r.er === "full" ? "الرسائل كثيرة اليوم. أعد المحاولة غدًا." : "لم تُرسل. أعد المحاولة.";
      else { mem(TK, [...(mem(TK) || []), r.t].slice(-50)); F.reset(); F.ok.checked = true; M.className = "say2 good"; M.textContent = k === "c" ? "✅ وصل تعليقك، ويظهر هنا بعد المراجعة." : "✅ وصلت رسالتك، والرد يظهر لك في صفحة «اسأل أو اقترح»."; if (k !== "c") { label(); own(); } }
    } catch (e) { M.textContent = "تعذّر الإرسال. تأكد من الإنترنت ثم أعد المحاولة."; }
    B.disabled = false;
  }
  let half = ""; // وصل التعليق ولم يكتمل نشره: المحاولة التالية تكمله ولا تكرره
  async function admin(F, b) {
    const M = F.querySelector(".say2"), B = F.querySelector("button.gold"), r = F.x.value.trim().replace(/[<>\s]+/g, " ");
    const say = (t) => (M.textContent = t); M.className = "say2";
    if (r.length < 3) return say("اكتب تعليقك أولًا.");
    B.disabled = true; say("لحظة…");
    try {
      if (half !== b.id) { const s = await call({ a: "say", k: "c", b: b.id, n: "", x: ADM }); if (s.er) throw s.er; half = b.id; }
      const e = await IDARA.comment(b.id, ADM, r); if (e) throw e;
      half = ""; L = [{ k: "c", b: b.id, n: "", x: ADM, r, t: Date.now() }, ...L]; mem("hikma_say", L);
      if (cur === b || cur.id === b.id) { klam(b); const m = $("#klam .say2"); m.className = "say2 good"; m.textContent = "✅ نُشر تعليق الإدارة، ويراه كل الزوار."; }
    } catch (e) { say(e === "key" ? "مفتاح الإدارة لم يعد صالحًا. افتح صفحة الإدارة وألصق الرابط الجديد." : e === "full" ? "الرسائل كثيرة اليوم. أعد المحاولة غدًا." : "لم يُنشر. تأكد من الإنترنت ثم أعد المحاولة."); B.disabled = false; }
  }
  function klam(b) {
    cur = b; const K = $("#klam"); if (!L) { K.innerHTML = ""; return; }
    const A = seen().filter((m) => m.k === "c" && m.b === b.id), me = !!(window.IDARA && IDARA.comment && localStorage.getItem("hikma_key"));
    A.sort((x, y) => !!isA(y) - !!isA(x)); // تعليق الإدارة أولًا
    K.innerHTML = `<h3>آراء القرّاء</h3>${A.map(row).join("") || '<p class="mid0">لا توجد تعليقات بعد. كن أول من يكتب رأيه.</p>'}${me ? `<form novalidate><label><span>تعليقك باسم الإدارة</span><textarea name="x" rows="3" maxlength="1000"></textarea></label><p class="say2" role="alert"></p><button class="btn gold">انشر تعليق الإدارة</button></form>` : `<form novalidate><label><span>اسمك (اختياري)</span><input name="n" maxlength="40"></label><label><span>تعليقك على الكتاب</span><textarea name="x" rows="3" maxlength="600"></textarea></label>${terms()}<p class="say2" role="alert"></p><button class="btn gold">أرسل التعليق</button></form>`}${back()}${b.author ? rep(`كتاب «${b.title}»، ${b.author}`) : ""}`;
    K.querySelector("form").onsubmit = (e) => { e.preventDefault(); me ? admin(e.target, b) : send(e.target, "c", b.id); };
  }
  const R = $("#rsF"), label = () => ($("#rsL").textContent = { s: "سؤالك", m: "اقتراحك", i: "رسالتك" }[R.k.value]);
  R.querySelector(".say2").insertAdjacentHTML("beforebegin", terms());
  R.k.forEach((r) => (r.onchange = label));
  R.onsubmit = (e) => { e.preventDefault(); if (L) send(R, R.k.value, ""); };
  async function own() {
    const t = mem(TK) || []; if (!t.length) return;
    try { const r = await call({ a: "mine", t }); $("#rsM").innerHTML = (r.c || []).length ? "<h3>رسائلك</h3>" + r.c.map((m) => `<article class="kl"><small>${m.r ? "وصل الرد" : m.st === "wait" ? "بانتظار المراجعة" : "قُرئت"}</small><p>${esc(m.x)}</p>${m.r ? `<p class="rd"><b>جواب المكتبة</b>${esc(m.r)}</p>` : ""}</article>`).join("") : ""; } catch (e) {}
  }
  function qs() { const Q = seen().filter((m) => m.k === "s"); $("#rsQ").innerHTML = (Q.length ? "<h3>أسئلة القرّاء</h3>" + Q.map(row).join("") : "") + back(); R.querySelector("button").disabled = !L; if (!L) R.querySelector(".say2").textContent = "تُفتح الرسائل قريبًا."; else if (R.querySelector(".say2").textContent.includes("قريبًا")) R.querySelector(".say2").textContent = ""; }
  const links = () => document.querySelectorAll("[data-say]").forEach((e) => (e.hidden = !L));
  links();
  window.TAF = {
    home(E) { const Q = seen().filter((m) => m.k === "s").slice(0, 3); E.hidden = !Q.length; E.querySelector("div").innerHTML = Q.map(row).join(""); },
    data, klam, open() { label(); qs(); own(); },
    got(c) { const was = !!L; L = Array.isArray(c) ? c : null; mem("hikma_say", L); links(); const v = document.body.dataset.at; if (v === "rasil") qs(); if (v === "gate") TAF.home($("#qH")); if (v === "book" && cur && !($("#klam").contains(document.activeElement) && was)) { const f = $("#klam form"); if (!f || !f.x.value) klam(cur); } },
  };
})();
