// تفسير الأحلام: كتابان قديمان وبحث بالكلمة. الملفات من .dev/hikma/ahlam.py
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const V = document.currentScript.src.split("?")[1] || "";
  const B = [["sirin", "منتخب الكلام في تفسير الأحلام", "منسوب إلى ابن سيرين", "كتاب قديم", "اشتهر باسم ابن سيرين (ت ١١٠ هـ)، ونسبته إليه لا تصح عند المحققين."],
    ["shahin", "الإشارات في علم العبارات", "خليل بن شاهين الظاهري", "ت 873 هـ", "جمعه ابن شاهين من كتب المعبّرين قبله، ورتّبه في ثمانين بابًا."]];
  const NOTE = "هذه أقوال من كتب قديمة ننقلها كما هي، وليست حكمًا مؤكدًا على ما سيقع، فلا تبنِ عليها قرارًا.";
  const TRY = ["الأسنان", "الحية", "البحر", "الذهب", "الميت", "النار", "المطر", "الطيران"];
  const box = {}, get = (k) => box[k] || (box[k] = fetch(`ahlam/${k}.json?${V}`).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[k]; throw e; }));
  const cl = (s, norm) => norm(s).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  // نسخة البحث: [فصل، فقرة، نصها موحّدًا] مرة واحدة لكل كتاب
  const flat = {}, F = async (k, norm) => flat[k] || (flat[k] = (await get(k)).flatMap(([h, , P], i) => P.map((p, j) => [i, j, " " + cl(p, norm) + " "])));
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد المحاولة.</p>', WAIT = '<p class="wait">جارٍ البحث في الكتابين…</p>';
  const nM = (n) => n === 1 ? "موضع واحد" : n === 2 ? "موضعان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " مواضع" : " موضعًا");
  // الكلمة وحدها، ومع «ال» والحروف المتصلة بها
  const rx = (w) => { const b = w.length > 4 && w.startsWith("ال") ? w.slice(2) : w; return `[وف]?(?:[بك]?ال|لل|[بكل])?${b}`; };
  // كلام الناس عن الحلم لا يدخل في البحث: «رأيت في المنام حية» يُبحث فيه عن «حية»
  const SKIP = new Set("حلم حلمت الحلم حلمي رايت رايته راى اني انني اني كاني كان في من على عن الى مع ان انا المنام منام منامي نومي النوم تفسير تاويل رويا رويه رؤيا رؤيه ما معنى هو هي و".split(" "));
  let run = 0;

  const home = () => `<p class="wait">اكتب ما رأيته في المنام بكلمة أو كلمتين، ليظهر ما قيل فيه في الكتابين.</p><div class="fm ch">${TRY.map((w) => `<button type="button" data-dw="${w}">${w}</button>`).join("")}</div>
    <h3>كتب تفسير الأحلام</h3><div class="tg dg">${B.map((b, i) => `<a class="book" href="#db-${b[0]}">${jild(25 + i, b[1], b[2], ar(b[3]))}</a>`).join("")}</div><p class="src">${NOTE}</p>`;
  async function find(raw, A, norm) {
    const me = ++run, all = cl(raw, norm).split(" ").filter(Boolean), W = [...new Set(all.filter((w) => !SKIP.has(w) && w.length > 1))];
    if (!W.length) { A.innerHTML = home(); return; }
    A.innerHTML = WAIT;
    try {
      const D = await Promise.all(B.map((b) => get(b[0]))), S = await Promise.all(B.map((b) => F(b[0], norm)));
      if (me !== run) return;
      const R = W.map((w) => new RegExp(` ${rx(w)}(?= )`)), w0 = R.map((r) => new RegExp(r.source + "( |$)"));
      const hit = B.map((b, i) => S[i].filter((x) => R.every((r) => r.test(x[2]))).map((x) => {
        // الأقرب: ما كانت الكلمة في عنوان فصله، ثم ما جاءت في أول فقرته
        const h = " " + cl(D[i][x[0]][0], norm) + " ", at = Math.max(...R.map((r) => x[2].search(r)));
        return [x[0], x[1], (R.every((r) => r.test(h)) ? 0 : 1000) + at];
      }).sort((a, c) => a[2] - c[2]));
      const n = hit[0].length + hit[1].length, q = esc(raw.trim());
      const mark = (p) => p.split(" ").map((x) => { const t = " " + cl(x, norm) + " "; return w0.some((r) => r.test(t)) ? `<mark>${esc(x)}</mark>` : esc(x); });
      // الفقرة الطويلة: ما حول الكلمة
      const bit = (p) => { const M = mark(p), i = Math.max(0, M.findIndex((x) => x[0] === "<")), a = i < 30 ? 0 : i - 12, z = a + 60; return (a ? "… " : "") + M.slice(a, z).join(" ") + (z < M.length ? " …" : ""); };
      const row = (k, d) => (r) => `<a href="#d-${B[k][0]}-${r[0] + 1}-${r[1] + 1}"><span>${bit(d[r[0]][2][r[1]])}</span><small>${esc(d[r[0]][0])}</small></a>`;
      A.innerHTML = !n ? `<p class="wait">لم يرد «${q}» في الكتابين. جرّب كلمة واحدة، أو كلمة أخرى بالمعنى نفسه.</p>`
        : `<p class="src">${NOTE}</p>` + B.map((b, i) => hit[i].length ? `<h3>${b[1]}: ${nM(hit[i].length)}</h3><p class="mid">${esc(b[2])}</p><div class="dr">${hit[i].slice(0, 10).map(row(i, D[i])).join("")}</div>${hit[i].length > 10 ? `<button type="button" class="btn gold dm" data-dm="${i}">اعرض المزيد (بقي ${ar(hit[i].length - 10)})</button>` : ""}` : "").join("");
      const at = [10, 10];
      A.querySelectorAll("[data-dm]").forEach((e) => (e.onclick = () => { const i = +e.dataset.dm; e.previousElementSibling.insertAdjacentHTML("beforeend", hit[i].slice(at[i], (at[i] += 30)).map(row(i, D[i])).join("")); if (at[i] >= hit[i].length) e.remove(); else e.textContent = `اعرض المزيد (بقي ${ar(hit[i].length - at[i])})`; }));
    } catch (e) { if (me === run) A.innerHTML = ERR; }
  }
  const of = (k) => B.find((b) => b[0] === k);
  async function book(k) {
    const b = of(k), L = $("#dL"); $("#dT").textContent = b[1]; $("#dS").textContent = b[2] + "، " + ar(b[3]) + ". " + b[4];
    L.innerHTML = '<p class="wait">جارٍ التحميل…</p>';
    try { const D = await get(k); if (location.hash !== "#db-" + k) return; L.innerHTML = D.map(([h, , P], i) => P.length ? `<a href="#d-${k}-${i + 1}"><i>${ar(i + 1)}</i><b>${esc(h)}</b></a>` : `<h3>${esc(h)}</h3>`).join(""); } catch (e) { L.innerHTML = ERR; }
  }
  async function item(k, n, p) {
    const W = $("#dI"), here = location.hash; W.innerHTML = '<p class="wait">جارٍ التحميل…</p>'; $("#dB").href = "#db-" + k;
    try {
      const D = await get(k), x = D[n - 1]; if (location.hash !== here) return;
      if (!x || !x[2].length) { W.innerHTML = '<p class="wait">هذا الفصل غير موجود.</p>'; return; }
      const near = (s) => { let i = n - 1 + s; while (D[i] && !D[i][2].length) i += s; return D[i] ? `<a class="btn" href="#d-${k}-${i + 1}">${s < 0 ? "→ السابق" : "التالي ←"}</a>` : "<span></span>"; };
      W.innerHTML = `<h2>${esc(x[0])}</h2><h3>${of(k)[1]}</h3>${x[2].map((t, i) => `<p${i === p - 1 ? ' class="on"' : ""}>${esc(t)}</p>`).join("")}<div class="nx">${near(-1)}${near(1)}</div>`;
      document.title = x[0].slice(0, 60) + " — " + of(k)[1] + " — مكتبة سراج الألباب";
      const e = W.querySelector(".on"); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - $("#bar").offsetHeight - 30);
    } catch (e) { if (location.hash === here) W.innerHTML = ERR; }
  }
  window.AHLAM = { B, find, book, item, has: (k) => !!of(k), stop() { run++; } };
})();
