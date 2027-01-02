// التوراة والإنجيل: القراءة والبحث. الملفات من .dev/hikma/tawrat.py
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const V = document.currentScript.src.split("?")[1] || "";
  const B = [["GEN", "سفر التكوين", 50, 0], ["EXO", "سفر الخروج", 40, 0], ["LEV", "سفر اللاويين", 27, 0], ["NUM", "سفر العدد", 36, 0], ["DEU", "سفر التثنية", 34, 0],
    ["MAT", "إنجيل متى", 28, 1], ["MRK", "إنجيل مرقس", 16, 1], ["LUK", "إنجيل لوقا", 24, 1], ["JHN", "إنجيل يوحنا", 21, 1]];
  const G = ["التوراة", "الإنجيل"], of = (k) => B.find((b) => b[0] === k);
  const box = {}, get = (k) => box[k] || (box[k] = fetch(`tawrat/${k}.json?${V}`).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[k]; throw e; }));
  const cl = (s) => s.replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\u0621-\u064A ]/g, " ").replace(/\s+/g, " ").trim();
  const rx = (w) => new RegExp(` [وف]?(?:[بك]?ال|لل|[بكل])?${w.length > 4 && w.startsWith("ال") ? w.slice(2) : w}(?= )`);
  const nC = (n) => ar(n) + (n > 10 ? " أصحاحًا" : " أصحاحات"), nM = (n) => n === 1 ? "موضع واحد" : n === 2 ? "موضعان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " مواضع" : " موضعًا");
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد المحاولة.</p>', WAIT = '<p class="wait">جارٍ التحميل…</p>';
  let run = 0, flat = null, tm = 0;

  const books = () => G.map((g, i) => `<h3>${g}</h3><div class="wb">${B.filter((b) => b[3] === i).map((b) => `<a href="#w-${b[0]}"><b>${b[1]}</b><small>${nC(b[2])}</small></a>`).join("")}</div>`).join("") + `<h3>كتاب الصابئة المندائيين</h3><div class="dnS">${SHELF(SITE.dian)}</div>`;
  async function find() {
    const L = $("#wL"), me = ++run, W = [...new Set(cl($("#wq").value).split(" ").filter((w) => w.length > 1))];
    if (!W.length) { L.innerHTML = books(); return; }
    L.innerHTML = '<p class="wait">جارٍ البحث…</p>';
    try {
      if (!flat) { const D = await Promise.all(B.map((b) => get(b[0]))); flat = D.flatMap((d, i) => d.flatMap((c, j) => c.filter((x) => x[0] !== "#").map((x, n) => [B[i], j + 1, n + 1, x, " " + cl(x) + " "]))); }
      if (me !== run) return;
      const R = W.map(rx), H = flat.filter((x) => R.every((r) => r.test(x[4])));
      const row = (x) => `<a href="#w-${x[0][0]}-${x[1]}-${x[2]}"><span>${x[3].split(" ").map((w) => { const t = " " + cl(w) + " "; return R.some((r) => r.test(t)) ? `<mark>${esc(w)}</mark>` : esc(w); }).join(" ")}</span><small>${x[0][1]}، الأصحاح ${ar(x[1])}، الآية ${ar(x[2])}</small></a>`;
      L.innerHTML = !H.length ? '<p class="wait">لم ترد هذه الكلمات. جرّب كلمة واحدة.</p>' : G.map((g, i) => { const h = H.filter((x) => x[0][3] === i); return h.length ? `<h3>${g}: ${nM(h.length)}</h3><div class="dr">${h.slice(0, 15).map(row).join("")}</div>${h.length > 15 ? `<button type="button" class="btn gold dm" data-wm="${i}">اعرض المزيد</button>` : ""}` : ""; }).join("");
      L.querySelectorAll("[data-wm]").forEach((e) => { let at = 15; const h = H.filter((x) => x[0][3] === +e.dataset.wm); e.onclick = () => { e.previousElementSibling.insertAdjacentHTML("beforeend", h.slice(at, (at += 40)).map(row).join("")); if (at >= h.length) e.remove(); }; });
    } catch (e) { if (me === run) L.innerHTML = ERR; }
  }
  $("#wq").oninput = () => { clearTimeout(tm); tm = setTimeout(find, 300); };

  async function read(k, c, v) {
    const W = $("#wT"), b = of(k), here = location.hash; $("#wB").href = c ? "#w-" + k : "#tawrat"; $("#wB").textContent = c ? "→ رجوع إلى " + b[1] : "→ رجوع إلى كتب الأديان الأخرى";
    if (!c) { W.innerHTML = `<h2>${b[1]}</h2><h3>${G[b[3]]}، اختر الأصحاح</h3><div class="wc">${Array.from({ length: b[2] }, (_, i) => `<a href="#w-${k}-${i + 1}">${ar(i + 1)}</a>`).join("")}</div>`; document.title = `${b[1]} — مكتبة سراج الألباب`; return; }
    W.innerHTML = WAIT;
    try {
      const T = (await get(k))[c - 1]; if (location.hash !== here) return;
      if (!T) { W.innerHTML = '<p class="wait">هذا الأصحاح غير موجود.</p>'; return; }
      let n = 0; const i = B.indexOf(b), go = (d) => { const x = c + d, o = x < 1 ? B[i - 1] : x > b[2] ? B[i + 1] : b; return o ? `<a class="btn" href="#w-${o[0]}-${x < 1 ? o[2] : x > b[2] ? 1 : x}">${d < 0 ? "→ السابق" : "التالي ←"}</a>` : "<span></span>"; };
      W.innerHTML = `<h2>الأصحاح ${ar(c)}</h2><h3>${b[1]}</h3>${T.map((x) => x[0] === "#" ? `<h4>${esc(x.slice(1))}</h4>` : `<p${++n === v ? ' class="on"' : ""}><i>${ar(n)}</i> ${esc(x)}</p>`).join("")}<div class="nx">${go(-1)}${go(1)}</div>`;
      document.title = `${b[1]}، الأصحاح ${ar(c)} — مكتبة سراج الألباب`;
      const o = W.querySelector(".on"); if (o) scrollTo(0, o.getBoundingClientRect().top + scrollY - $("#bar").offsetHeight - 30);
    } catch (e) { if (location.hash === here) W.innerHTML = ERR; }
  }
  window.TAWRAT = { G, find, read, has: (k) => !!of(k) };
})();
