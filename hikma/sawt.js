// التلاوة من مشغّل يوتيوب نفسه: لا ملف محفوظ عندنا، ولا اتصال بيوتيوب قبل أن يضغط القارئ الزر
window.SAWT = (() => {
  // نامق مصطفى حسين (رحمه الله): [السور في التسجيل، المقطع، ما فيه من الآيات كما كتبه ناشره]
  const NQ = [
    [[2], "nQpfhz2KrIQ", "الآيات ١–٨٦"], [[3], "MohjoNP7ifY", "الآيات ١١٨–١٩٤"], [[4], "cdWnd15fv-U", "ما تيسّر منها"], [[5], "25tQTSLZdxg", "الآيات ٤٤–١٠٥"],
    [[8], "VmEUI4sZySs", "الآيات ١–٣٩"], [[12], "HrHnXws81BI", "الآيات ١–٧٨"], [[17], "_FaXRdmEB9U", "الآيات ٣١–٧٢"], [[18], "--EFgfjnzms", "الآيات ٦٠–١١٠"],
    [[19], "4Y3BjHgml_M", "الآيات ١–٤٩"], [[20], "ojeFTn81RIY", "الآيات ٧٤–١٣٠"], [[25], "hexzkjioxWw", "الآيات ٢١–٧٢"], [[28], "veOFjDina8g", "الآيات ٧–٤٢"],
    [[36], "gnBsp6blNa4", "السورة كاملة"], [[38], "Mc7MOfxu-AI", "الآيات ٢١–٨١"], [[47, 89], "YRE36cm8OTk", "سورة محمد ثم الفجر"], [[48], "wTTrJqmdf5M", "ما تيسّر منها"],
    [[49], "JaGs7RTW7yE", ""], [[50], "gjUW7S_H1BA", "الآيات ١–٣٦"], [[52, 53, 54], "3O_p70hbHrA", "الطور ثم النجم ثم القمر"], [[55], "HKWYB6yPkvo", "السورة كاملة"],
    [[56, 108], "-MbtxDKkzM4", "الواقعة ثم الكوثر"], [[72], "jbydJHdG4sg", ""], [[73], "Mnjf6oAdo-s", ""], [[76], "TqKra7AKVco", ""],
    [[78, 79, 80, 81], "h75wsACUH0g", "النبأ ثم النازعات ثم عبس ثم التكوير"], [[82, 83, 84, 85, 86], "2I4ePNAtlpU", "الانفطار ثم المطففين ثم الانشقاق ثم البروج ثم الطارق"]
  ];
  const nq = (s) => NQ.find((x) => x[0].includes(s));
  // الشيخ فاضل المالكي: [الدعاء، المقطع، رابط نصه في المكتبة]. اختاره الشيخ صوتًا واحدًا لكل الأدعية
  const DU = [
    ["دعاء كميل", "QvV9MmPvt3Y", "#h-kafcami-802"], ["الجوشن الكبير", "LdGaavNqqW4", "#h-kafcami-166"], ["الجوشن الصغير", "nY_M8Iwb2ec", "#h-bihar-3019-3"],
    ["دعاء أبي حمزة الثمالي", "oWIQeHXqc0o", "#h-kafcami-812"], ["دعاء الافتتاح", "brQoqVPeiYU", "#h-kafcami-810-1"], ["دعاء السمات", "Isy6nliORGQ", "#h-kafcami-490-16"],
    ["دعاء المجير", "nt8pNI_bYNA", "#h-kafcami-171"], ["دعاء الندبة", "nf87TZIidyA", "#h-mazar-166"], ["دعاء الحسين يوم عرفة", "fgevEfhhJ_c", "#h-iqbal-192-31"],
    ["دعاء أهل الثغور", "J5LdrvUkAeU", "#h-sahifa-27"], ["زيارة وارث", "mIT3t_VItfE", "#h-mazar-127-22"], ["زيارة الأربعين", "VN31zBX9cdQ", "#h-mazar-143"], ["زيارة أمين الله", "5HOV5k0Pa-4", "#h-kafcami-733"],
    ["دعاء الصباح", "k7YL-Y_p8A4"], ["دعاء الأمان", "54BSuZLm38s"], ["دعاء البهاء", "-a0jtP54UU8"], ["المناجاة المنظومة", "6u6cYFZXzdM"], ["حديث الكساء", "tPuD2H6g4Ec"],
    ["زيارة أمير المؤمنين", "FUWWQw6S7g8"], ["زيارة العباس", "6BP4Gcgg1h0"], ["زيارة الرسول الأعظم", "sMunO5jqF68"]
  ], MK = "بصوت الشيخ فاضل المالكي";
  // الشيخ عبد الزهراء الكعبي (رحمه الله): المقتل كاملًا
  const MQ = { ashura: ["المقتل يوم عاشوراء", "XLfpJCFBDC4"], arbain: ["مسير السبايا والأربعين", "hTMyUjdT8R0"] }, KB = "بصوت الشيخ عبد الزهراء الكعبي";
  const maqtal = (k) => { const L = k ? [k].filter((x) => MQ[x]) : Object.keys(MQ); return L.length ? `<div class="lis">${L.map((x) => `<button class="btn gold" data-mq="${x}">استمع: ${MQ[x][0]}<small>${KB}</small></button>`).join("")}</div>` : ""; };
  const stop = () => document.querySelectorAll(".ytb").forEach((e) => e.remove());
  // el: يوضع المشغّل بعده
  function play(el, id, name, note) {
    stop();
    const D = document.createElement("div"); D.className = "ytb"; D.setAttribute("role", "group"); D.setAttribute("aria-label", name);
    D.innerHTML = `<div><b>${name}</b>${note ? `<span>${note}</span>` : ""}</div>${navigator.onLine ? `<iframe title="${name}" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : "<div>الصوت يحتاج إلى الإنترنت.</div>"}<div><a class="lnk" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">افتحها في يوتيوب</a><button class="btn">أغلق</button></div>`;
    D.querySelector("button").onclick = stop; el.after(D); D.scrollIntoView({ block: "nearest" });
  }
  // من خرج من السورة تقف التلاوة، ومن لمس آية فيها تستمر
  let was = ""; const of = () => (location.hash.match(/^#q-\d+/) || [location.hash])[0];
  addEventListener("hashchange", () => { if (of() !== was) stop(); was = of(); }); was = of();
  // صفحة نص الدعاء: زر الاستماع فوق أوله
  function page(W) {
    const m = location.hash.match(/^#h-(ashura|arbain)-/); if (m) return W.querySelector("h3").insertAdjacentHTML("afterend", maqtal(m[1]));
    const d = DU.find((x) => x[2] === location.hash); if (!d) return;
    const e = W.querySelector("p.on") || W.querySelector("h3").nextElementSibling, B = document.createElement("div"); B.className = "lis";
    B.innerHTML = `<button class="btn gold">استمع ${MK}</button><small>قد يختلف لفظ القراءة قليلًا عن النص المكتوب هنا.</small>`; B.firstChild.onclick = () => play(B, d[1], d[0], MK); e.before(B);
  }
  // صفحة الأدعية: قائمة المسموع
  const duas = () => `<details class="mnj" id="duS"><summary>أدعية وزيارات مسموعة<small>${MK}</small></summary><div class="du">${DU.map((x, i) => x[2] ? `<a href="${x[2]}">${x[0]}</a>` : `<button data-du="${i}">${x[0]}</button>`).join("")}</div></details>`;
  document.addEventListener("click", (e) => { const q = e.target.closest("[data-mq]"); if (q) return play(q.parentNode, MQ[q.dataset.mq][1], MQ[q.dataset.mq][0], KB); const b = e.target.closest("[data-du]"); if (b) { const d = DU[b.dataset.du]; play(b.parentNode, d[1], d[0], MK); } });
  const names = (Q) => NQ.flatMap((x) => x[0].map((s) => [s, x[2]])).sort((a, b) => a[0] - b[0]).map(([s]) => `<a class="btn" href="#q-${s}">${Q[s - 1].n}</a>`).join("");
  return { nq, maqtal, page, duas, DU, NQ, play, stop, names, NAME: "تلاوة نامق مصطفى حسين" };
})();
