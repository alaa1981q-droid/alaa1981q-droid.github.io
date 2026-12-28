// الإدارة داخل صفحة المكتبة (#idara): زرها يظهر في جهاز المدير فقط، والمفتاح يفحصه برنامج الاستلام في كل طلب
(function () {
  if (top !== self) { window.IDARA = { open() {} }; return; } // لا تعمل الإدارة داخل صفحة موقع آخر
  const $ = (s) => document.querySelector(s), KEY = "hikma_key";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  // تاريخ النشر يُكتب وحده بآخر النبذة يوم الموافقة (يقرؤه script.js)، ولا يتغيّر بتعديل الكتاب
  const PD = /\s*⟦.*$/, today = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10);
  let H = null, B = [], C = [], tab = "wait", busy = 0;
  const msg = (t) => ($("#msg").textContent = t);
  const call = (o) => fetch(SITE.upload, { method: "POST", body: JSON.stringify({ ...o, k: localStorage.getItem(KEY) }) }).then((r) => r.json());

  async function load() {
    if (!SITE.upload) return msg("استقبال الكتب لم يُفتح بعد.");
    if (!localStorage.getItem(KEY)) return key("هذه الصفحة لمدير المكتبة فقط.");
    msg("جارٍ التحميل…");
    try {
      const r = await call({ a: "admin" });
      if (r.er) return r.er === "key" ? ($("#adm").hidden = $("#ph").hidden = true, document.body.classList.remove("isadm"), key("هذا الرابط لم يعد صالحًا. انسخ آخر رابط وصل إلى بريد المكتبة.")) : msg("تعذّر التحميل. اضغط «حدّث».");
      $("#kf").hidden = true;
      B = r.b; C = (r.c || []).filter((m) => m.b !== "hijri"); draw(); day(); dl();
      // رسالة تاريخ من زائر: تُحذف وحدها، حتى لا تحجب بريد الرسائل
      for (const m of r.c || []) if (m.b === "hijri" && m.st === "wait") call({ a: "msg", id: m.id, st: "no" }).catch(() => 0);
    } catch (e) { msg("تعذّر الاتصال. تأكد من الإنترنت ثم اضغط «حدّث»."); }
  }
  // جهاز بلا مفتاح (ومنه تطبيق الهاتف): يلصق المدير الرابط الذي وصل إلى بريد المكتبة. ويصل إلى هنا بكتابة «إدارة المكتبة» في البحث (script.js)
  const key = (t) => { msg(t); $("#kf").hidden = false; };
  $("#kf").onsubmit = (e) => {
    e.preventDefault();
    const m = $("#kf input").value.match(/[0-9a-f]{64}/); $("#kf input").value = "";
    if (!m) return msg("هذا ليس رابط الإدارة. انسخ الرابط كاملًا من البريد ثم الصقه.");
    localStorage.setItem(KEY, m[0]); $("#kf input").blur(); load();
  };
  // خانات الكتابة تكبر على قدر النص، فيُقرأ كاملًا بلا سحب داخلها
  const fit = (t) => { t.style.height = "auto"; if (t.scrollHeight) t.style.height = t.scrollHeight + 4 + "px"; }, fits = (E) => E.querySelectorAll("textarea").forEach(fit);
  $("#list").addEventListener("input", (e) => { if (e.target.tagName === "TEXTAREA") fit(e.target); });
  $("#list").addEventListener("toggle", (e) => fits(e.target), true);
  addEventListener("resize", () => fits($("#list")));
  function draw() { cards(); fits($("#list")); }
  function cards() {
    const n = B.filter((b) => b.st === "wait").length + C.filter((m) => m.st === "wait").length;
    $("#adm").hidden = $("#ph").hidden = false; document.body.classList.add("isadm"); $("#adm").innerHTML = "الإدارة" + (n ? ` <i>${String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d])}</i>` : "");
    document.querySelectorAll("[data-t]").forEach((e) => {
      const n = e.dataset.t === "say" ? C.filter((m) => m.st === "wait").length : B.filter((b) => b.st === e.dataset.t).length;
      e.textContent = { wait: "بانتظارك", ok: "منشور", back: "مُرجَع", say: "الرسائل" }[e.dataset.t] + (n ? " (" + n + ")" : "");
      e.setAttribute("aria-pressed", e.dataset.t === tab);
    });
    if (tab === "say") return says();
    const L = B.filter((b) => b.st === tab);
    msg(L.length ? "" : { wait: "لا يوجد كتاب ينتظر المراجعة.", ok: "لا يوجد كتاب منشور للزوار بعد.", back: "لا يوجد كتاب مُرجَع." }[tab]);
    $("#list").innerHTML = L.map((b) => `<form class="card" data-id="${esc(b.id)}">
      <small>${new Date(b.t).toLocaleDateString("ar-IQ")}، ${(b.size / 1048576).toFixed(1)} ميغابايت، ${b.me ? "رفعه المؤلف نفسه" : "رفعه شخص لمؤلف آخر"}${b.st === "ok" ? (/^kutub-/.test(b.f) ? "، ✅ في مكانه الدائم" : "، ⏳ ينتقل إلى مكانه الدائم") : ""}</small>
      ${b.st !== "back" ? `${b.st === "ok" ? `<b>${esc(b.title)}</b><span>${esc(b.author)}، ${esc(FUNUN.name(b.cat))}</span><details><summary>غيّر قسمه أو بياناته</summary>` : ""}<label><span>العنوان</span><input name="title" maxlength="100" value="${esc(b.title)}"></label>
      <label><span>المؤلف</span><input name="author" maxlength="60" value="${esc(b.author)}"></label>
      <label><span>القسم (اختاره صاحب الكتاب، ولك أن تغيّره)</span><select name="cat">${FUNUN.options(b.cat, '<option value="+">＋ قسم جديد…</option>')}</select></label>
      <label hidden><span>اسم القسم الجديد</span><input name="nc" maxlength="30" placeholder="مثال: علم الآثار"></label>
      <label><span>النبذة</span><textarea name="desc" rows="2" maxlength="287">${esc(b.desc.replace(PD, "").slice(0, 287))}</textarea></label>${b.st === "ok" ? '<button class="btn gold" data-do="ok">احفظ التعديل</button></details>' : ""}`
      : `<b>${esc(b.title)}</b><span>${esc(b.author)}، ${esc(b.cat)}</span>${b.note ? `<span>ملاحظتك: ${esc(b.note)}</span>` : ""}`}
      <div class="acts">${b.f ? `<a class="btn" href="${/^kutub-/.test(b.f) ? SITE.gh + esc(b.f) : `https://drive.google.com/file/d/${encodeURIComponent(b.f)}/view`}" target="_blank" rel="noopener">اقرأ الكتاب</a>` : ""}
      ${b.st === "wait" ? '<button class="btn gold" data-do="ok">موافق، انشره</button><button class="btn" data-ask="back">أرجعه</button>' : ""}
      ${b.st === "ok" ? '<button class="btn" data-do="wait">أوقف نشره</button>' : ""}
      <button class="btn" data-ask="no">احذفه</button></div><div class="ask" hidden></div></form>`).join("");
  }
  // الرسائل والتعليقات: الجديدة أولًا
  function says() {
    msg(C.length ? "" : "لا توجد رسائل بعد.");
    const bk = (i) => { const b = SITE.books.concat(SITE.samarrai, SITE.tabatabai, SITE.haydari).find((x) => x.id === i) || B.find((x) => "z" + x.id === i); return b ? " على كتاب «" + esc(b.title) + "»" : ""; };
    $("#list").innerHTML = [...C.filter((m) => m.st === "wait"), ...C.filter((m) => m.st !== "wait")].map((m) => `<form class="card" data-id="${esc(m.id)}" data-msg="1">
      <small>${{ c: "تعليق", s: "سؤال", m: "اقتراح", i: "رسالة لك" }[m.k] || ""}${m.b ? bk(m.b) : ""}، ${m.n ? esc(m.n) : "بلا اسم"}، ${new Date(m.t).toLocaleDateString("ar-IQ")}${{ ok: "، ✅ منشور", done: "، تمّ" }[m.st] || ""}</small>
      <b>${esc(m.x)}</b>
      <label><span>ردّك (اختياري)</span><textarea name="r" rows="2" maxlength="1000">${esc(m.r)}</textarea></label>
      <div class="acts">${m.k === "c" || m.k === "s" ? `<button class="btn gold" data-do="ok">${m.st === "ok" ? "احفظ الرد" : "انشره مع الرد"}</button>` : ""}<button class="btn${m.k === "c" || m.k === "s" ? "" : " gold"}" data-do="done">${m.st === "ok" ? "أوقف نشره" : "الرد لصاحبه فقط"}</button>
      <button class="btn" data-ask="no">احذفه</button></div><div class="ask" hidden></div></form>`).join("");
  }
  // التاريخ الهجري: تقديم يوم أو تأخيره، ثم اعتماده لكل الزوار
  const A2 = $("#hjA"), hs = (t) => (A2.querySelector("p").textContent = t);
  function day() { H = TAQWIM.hij(new Date()); A2.hidden = false; A2.querySelector("b").textContent = TAQWIM.hT(H); A2.querySelector("[data-h=s]").disabled = true; }
  A2.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b || busy) return; const k = b.dataset.h;
    if (k !== "s") { H = TAQWIM.move(H, +k); A2.querySelector("b").textContent = TAQWIM.hT(H); A2.querySelector("[data-h=s]").disabled = false; return hs("اضغط «اعتمده لكل الزوار» ليُحفظ."); }
    busy = 1; b.disabled = true; hs("لحظة…"); const x = TAQWIM.text(H);
    try {
      const s = await fetch(SITE.upload, { method: "POST", body: JSON.stringify({ a: "say", k: "c", b: "hijri", n: "", x }) }).then((r) => r.json()); if (s.er) throw 0;
      const r = await call({ a: "admin" }), m = (r.c || []).filter((y) => y.b === "hijri" && y.x === x && y.st === "wait")[0]; if (!m) throw 0;
      const o = await call({ a: "msg", id: m.id, st: "ok", r: "" }); if (o.er) throw 0;
      TAQWIM.got([{ b: "hijri", x, t: Date.now() }]); hs("✅ اعتُمد لكل الزوار.");
      for (const y of r.c) if (y.b === "hijri" && y.id !== m.id) await call({ a: "msg", id: y.id, st: "no" }); // القديم لا حاجة إليه
    } catch (e) { b.disabled = false; hs("لم يتمّ. تأكد من الإنترنت ثم أعد المحاولة."); }
    busy = 0;
  };
  // عدد التنزيلات من GitHub: الملف الحالي + ما سبقه (n= في ملاحظات الإصدار، يكتبه hikma-apk.yml قبل استبدال الملف)
  async function dl() {
    const D = $("#dlA"), f = (n) => n.toLocaleString("ar-IQ"); D.hidden = false;
    try {
      const L = await fetch("https://api.github.com/repos/alaa1981q-droid/alaa1981q-droid.github.io/releases?per_page=100").then((r) => { if (!r.ok) throw 0; return r.json(); });
      const sum = (t) => L.filter((r) => t.test(r.tag_name)).reduce((n, r) => n + +((r.body || "").match(/<!-- n=(\d+) -->/) || [0, 0])[1] + r.assets.reduce((m, a) => m + a.download_count, 0), 0), k = sum(/^kutub-\d+$/);
      D.innerHTML = `<span>مرات تنزيل تطبيق المكتبة</span><b>${f(sum(/^hikma-app$/))}</b>${k ? `<span>ومرات تنزيل الكتب المرفوعة: ${f(k)}</span>` : ""}`;
    } catch (e) { D.innerHTML = "<span>تعذّر جلب عدد التنزيلات الآن. اضغط «حدّث» بعد قليل.</span>"; }
  }
  document.querySelector("#tabs").onclick = (e) => { const t = e.target.dataset.t; if (t) { tab = t; draw(); } };
  $("#re").onclick = (e) => { e.preventDefault(); load(); };
  $("#list").onsubmit = (e) => e.preventDefault();
  $("#list").onchange = (e) => { if (e.target.name === "cat") { const i = e.target.form.nc; i.closest("label").hidden = e.target.value !== "+"; if (e.target.value === "+") i.focus(); } };
  $("#list").onclick = async (e) => {
    const t = e.target.closest("button"); if (!t || busy) return;
    const F = t.closest("form"), A = F.querySelector(".ask"), k = t.dataset.ask;
    if (k) {
      A.hidden = false;
      A.innerHTML = k === "back" ? '<label><span>ملاحظة لصاحب الكتاب</span><textarea name="note" rows="2" maxlength="300" placeholder="مثال: الملف ناقص، ارفعه كاملًا"></textarea></label><button class="btn gold" data-do="back">أرجِعه الآن</button> <button class="btn" data-x>تراجع</button>'
        : (F.dataset.msg ? '<p>هل تحذف هذه الرسالة؟</p>' : '<p>هل تحذف هذا الكتاب من المكتبة؟</p>') + '<button class="btn gold" data-do="no">نعم، احذفه</button> <button class="btn" data-x>تراجع</button>';
      return;
    }
    if ("x" in t.dataset) { A.hidden = true; return; }
    if (!t.dataset.do) return;
    const nw = F.cat && F.cat.value === "+", ed = tab === "ok" && t.dataset.do === "ok";
    if (nw && t.dataset.do === "ok" && F.nc.value.trim().length < 2) { msg("اكتب اسم القسم الجديد."); return F.nc.focus(); }
    busy = 1; F.style.opacity = 0.5; msg("لحظة…");
    const M = F.dataset.msg, o = { a: M ? "msg" : "do", id: F.dataset.id, st: t.dataset.do };
    ["title", "author", "cat", "desc", "note", "r"].forEach((n) => { if (F[n] && F[n].value !== undefined) o[n] = F[n].value; }); if (nw) o.cat = F.nc.value.trim();
    if (!M && o.st === "ok") { const b = B.find((x) => x.id === o.id), d = ed && (b.desc.match(/⟦(\d{4}-\d\d-\d\d)⟧$/) || [0, SITE.dates[b.id]])[1]; o.desc = o.desc.replace(PD, "").slice(0, 287) + (ed && !d ? "" : ` ⟦${d || today()}⟧`); }
    try {
      const r = await call(o);
      if (r.er) { F.style.opacity = 1; msg("لم يتمّ. اضغط «حدّث» ثم أعد المحاولة."); }
      else { dispatchEvent(new Event("hikma-list")); await load(); if (tab) msg(M ? { ok: "✅ نُشر للزوار.", done: "✅ وصل ردّك لصاحبه.", no: "✅ حُذفت الرسالة." }[o.st] : { ok: ed ? "✅ حُفظ التعديل، والكتاب الآن في " + FUNUN.name(o.cat) + "." : "✅ نُشر الكتاب في " + FUNUN.name(o.cat || "") + ".", back: "✅ أُرجِع الكتاب، وتظهر ملاحظتك لصاحبه.", no: "✅ حُذف الكتاب.", wait: "✅ توقف نشر الكتاب." }[o.st]); }
    } catch (x) { F.style.opacity = 1; msg("تعذّر الاتصال. تأكد من الإنترنت."); }
    busy = 0;
  };
  // باركود فيه رابط الإدارة، يصوّره المدير بهاتفه. يظهر بضغطته ويختفي بعد دقيقة
  let off = 0; const hide = () => { clearTimeout(off); $("#qr").hidden = true; $("#qr").innerHTML = ""; };
  addEventListener("hashchange", hide);
  $("#ph").onclick = async () => {
    if (!$("#qr").hidden) return hide();
    try {
      if (!window.qrcode) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "idara/qrcode.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
      const q = qrcode(0, "M"); q.addData(new URL("idara/", location.href.split("#")[0]).href.split("?")[0] + "#k=" + localStorage.getItem(KEY)); q.make();
      $("#qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 24, scalable: true }) + "<p>وجّه كاميرا هاتفك إلى المربع، ثم اضغط الرابط الذي يظهر. هذا المربع هو مفتاح الإدارة، فلا تصوّره لأحد. يختفي بعد دقيقة.</p>";
      $("#qr").hidden = false; $("#qr").scrollIntoView({ block: "center" }); off = setTimeout(hide, 60000);
    } catch (e) { msg("تعذّر إظهار المربع. تأكد من الإنترنت."); }
  };
  if (SITE.upload && localStorage.getItem(KEY)) load();
  // ينشر تعليق الإدارة على كتاب (tafaul.js). يرجع رمز الخطأ، أو لا شيء إذا تم
  async function comment(b, x, r) {
    const l = await call({ a: "admin" }); if (l.er) return l.er;
    const m = (l.c || []).find((y) => y.k === "c" && y.b === b && y.x === x && y.st === "wait"); if (!m) return "miss";
    return (await call({ a: "msg", id: m.id, st: "ok", r })).er;
  }
  window.IDARA = { open() { fits($("#list")); if (!busy) load(); }, comment };
})();
