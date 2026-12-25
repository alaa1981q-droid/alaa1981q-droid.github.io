(function () {
  const S = SITE, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (s) => esc(s).replace(/&#\d+;|\d/g, (d) => (d.length > 1 ? d : "٠١٢٣٤٥٦٧٨٩"[d]));
  // البحث: بلا تشكيل، والهمزات والتاء المربوطة والياء موحّدة
  const norm = (s) => String(s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = S.books.concat(S.others);
  $("#soon").hidden = !!S.upload;
  $("#upF button").disabled = !S.upload;

  const file = (k) => k[0] === "/" ? { read: k, get: k } : { read: `https://drive.google.com/file/d/${k}/view`, get: `https://drive.google.com/uc?export=download&id=${k}` };
  const count = (b) => { const n = b.parts.length, v = /مجلّد/.test(b.parts[0][0]); return n === 1 ? "" : n === 2 ? (v ? "مجلّدان" : "جزءان") : ar(n) + (v ? " مجلّدات" : " أجزاء"); };

  let cat = "الكل", tab = "mine";
  function draw() {
    const words = norm($("#q").value).split(/\s+/).filter(Boolean);
    // البحث يشمل المكتبتين، وبلا بحث تظهر المكتبة المختارة وحدها
    const src = words.length ? all : tab === "mine" ? S.books : S.others;
    const cats = ["الكل", ...S.cats.filter((c) => src.some((b) => b.cat === c))];
    document.querySelectorAll("[data-tab]").forEach((e) => e.setAttribute("aria-pressed", e.dataset.tab === tab));
    $("#cats").hidden = !src.length;
    $("#invite").hidden = !!words.length || tab === "mine";
    $("#cats").innerHTML = cats.map((c) => `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join("");
    const list = src.filter((b) => {
      const t = norm([b.title, b.by, b.cat, b.desc, ...b.parts.map((p) => p[0])].join(" "));
      return (cat === "الكل" || b.cat === cat) && words.every((w) => t.includes(w));
    });
    $("#shelf").innerHTML = list.map((b) => `<a class="book" href="#k-${b.id}"><span class="cv"><img src="${b.cover}" alt="" loading="lazy"></span><b>${esc(b.title)}</b><small>${esc(b.cat)}${count(b) ? "، " + count(b) : ""}</small></a>`).join("");
    $("#none").hidden = !!list.length || !words.length;
  }
  $("#tabs").onclick = (e) => { const t = e.target.closest("[data-tab]"); if (t) { tab = t.dataset.tab; cat = "الكل"; $("#q").value = ""; draw(); } };
  $("#q").oninput = () => { cat = "الكل"; draw(); };
  $("#cats").onclick = (e) => { const c = e.target.dataset.cat; if (c) { cat = c; draw(); } };
  $("#clear").onclick = () => { $("#q").value = ""; cat = "الكل"; draw(); };
  draw();

  function book(b) {
    $("#book").innerHTML = `<div class="bk"><img src="${b.cover}" alt="غلاف ${esc(b.title)}"><div><h2>${esc(b.title)}</h2><p class="by">${esc(b.by)}</p><p>${esc(b.desc)}</p></div></div>
      <ul class="parts">${b.parts.map((p) => { const f = file(p[2]); return `<li><div><b>${ar(p[0])}</b><small>${ar(p[1])}</small></div><span><a class="btn gold" href="${f.read}" target="_blank" rel="noopener">اقرأ</a><a class="btn" href="${f.get}"${p[2][0] === "/" ? " download" : ' target="_blank" rel="noopener"'}>حمّل</a></span></li>`; }).join("")}</ul>`;
  }
  $("#aboutT").innerHTML = S.about.map((p) => `<p>${esc(p)}</p>`).join("");
  $("#links").innerHTML = S.links.map(([n, h]) => `<a class="btn" href="${h}" target="_blank" rel="noopener">${esc(n)}</a>`).join("");
  $("#uCat").innerHTML = '<option value="">اختر القسم</option>' + S.cats.map((c) => `<option>${esc(c)}</option>`).join("") + "<option>قسم آخر</option>";

  // الصفحات بعنوان الرابط، فزر الرجوع في الهاتف يعمل خطوة خطوة
  let y = 0, was = "";
  function show() {
    const h = location.hash.slice(1), b = h.startsWith("k-") && all.find((x) => x.id === h.slice(2));
    const v = b ? "book" : h === "maktaba" ? "lib" : h === "sheikh" ? "about" : h === "raf" ? "up" : "gate";
    if (was === "lib") y = scrollY;
    if (b) book(b);
    document.querySelectorAll("[data-v]").forEach((e) => (e.hidden = e.dataset.v !== v));
    document.body.dataset.at = v;
    if (v === "gate") $("#gate").classList.remove("open");
    document.title = (b ? b.title + " — " : "") + "مكتبة الشيخ علاء المطوري";
    scrollTo(0, v === "lib" && was === "book" ? y : 0);
    was = v;
  }
  addEventListener("hashchange", show);
  show();
  $("#enter").onclick = (e) => {
    if (calm) return;
    e.preventDefault();
    $("#gate").classList.add("open");
    setTimeout(() => (location.hash = "maktaba"), 1150);
  };

  // صفحة الرفع
  const f = $("#upF"), MAX = 20;
  f.who.forEach((r) => (r.onchange = () => { $("#uAl").textContent = f.who.value === "me" ? "اسمك كما يُكتب على الكتاب" : "اسم المؤلف"; }));
  f.pdf.onchange = () => { const x = f.pdf.files[0]; $("#uFn").textContent = x ? x.name + " — " + ar((x.size / 1048576).toFixed(1)) + " ميغابايت" : "اضغط لاختيار ملف PDF"; };
  f.onsubmit = (e) => {
    e.preventDefault();
    const x = f.pdf.files[0];
    const err = !f.author.value.trim() ? "اكتب اسم المؤلف." : !f.title.value.trim() ? "اكتب عنوان الكتاب." : !f.cat.value ? "اختر قسم الكتاب." : !x ? "اختر ملف الكتاب." : !/\.pdf$/i.test(x.name) ? "الملف يجب أن يكون PDF." : x.size > MAX * 1048576 ? `حجم الملف أكبر من ${ar(MAX)} ميغابايت.` : !f.ok.checked ? "أكّد أن الكتاب مسموح بنشره." : "";
    $("#uMsg").textContent = err;
  };
})();
