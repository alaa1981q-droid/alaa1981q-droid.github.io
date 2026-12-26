// «ختمة القرآن» و«حفظ القرآن»: خطة توزّع القرآن على الأيام، والقارئ يقرأ ورده هنا ويضغط زرًا واحدًا. تُحفظ في الجهاز فقط
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]), en = (s) => String(s).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
  // العدد مع المعدود: [واحد، اثنان، جمع القلة، المنصوب، المفرد]
  const N = (n, w) => n === 1 ? w[0] : n === 2 ? w[1] : ar(n) + " " + (n % 100 > 2 && n % 100 < 11 ? w[2] : n % 100 > 10 ? w[3] : w[4]);
  const DAY = ["يوم واحد", "يومان", "أيام", "يومًا", "يوم"], WRD = ["ورد واحد", "وردان", "أوراد", "وردًا", "ورد"];
  const V = document.currentScript.src.split("?")[1] || "";
  let Q = null; const load = async () => Q || (Q = (await (await fetch("quran/q.json?" + V)).json()).s);
  const mem = (k, v) => { const K = "hikma_wird_" + k; try { if (v === undefined) return JSON.parse(localStorage.getItem(K)); if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) {} };
  const day = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  const date = (n) => new Date(n * 864e5).toLocaleDateString("ar-IQ", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // أوائل الأجزاء الثلاثين [السورة، الآية] بحسب المصحف
  const JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
  const KH = [[30, "خلال ٣٠ يومًا", "جزء كل يوم. مناسبة لشهر رمضان"], [15, "خلال ١٥ يومًا", "جزآن كل يوم. ختمتان في رمضان"], [10, "خلال ١٠ أيام", "ثلاثة أجزاء كل يوم"], [60, "خلال شهرين", "نصف جزء كل يوم"]];
  const HF = [[120, "خلال ٤ أشهر"], [180, "خلال ٦ أشهر"], [365, "خلال سنة"], [730, "خلال سنتين"]];
  // المصحف المتداول ٦٠٤ صفحات، والصفحة ١٥ سطرًا
  const amount = (n) => { const l = Math.max(1, Math.floor(9060 / n)), p = Math.floor(l / 15), r = l % 15; return [p && N(p, ["صفحة", "صفحتان", "صفحات", "صفحة", "صفحة"]), r && N(r, ["سطر", "سطران", "أسطر", "سطرًا", "سطر"])].filter(Boolean).join(" و"); };
  const valid = (P, k) => P && P.n > 0 && P.n < 4000 && P.d >= 0 && P.d <= P.n && P.t > 0 ? P : null, plan = (k) => valid(mem(k), k);

  /* تقسيم القرآن: الآيات بترتيب الخطة، ثم توزيعها على الأيام بحسب طول النص. الآية لا تُقسم */
  function split(P) {
    const S = Q.map((x, i) => i), ord = P.o ? [0, ...S.slice(1).reverse()] : S, A = [];
    for (const s of ord) Q[s].a.forEach((t, a) => A.push([s + 1, a + 1, t.length]));
    const D = Array.from({ length: P.n }, () => []);
    if (!P.o && P.n <= 30 && 30 % P.n === 0) { let j = -1; for (const x of A) { if (JUZ[j + 1] && JUZ[j + 1][0] === x[0] && JUZ[j + 1][1] === x[1]) j++; D[Math.floor(j * P.n / 30)].push(x); } }
    else { const T = A.reduce((n, x) => n + x[2], 0); let c = 0; for (const x of A) { D[Math.min(P.n - 1, Math.floor((c + x[2] / 2) / T * P.n))].push(x); c += x[2]; } }
    return D;
  }
  const segs = (L) => { const R = []; for (const [s, a] of L) { const r = R[R.length - 1]; if (r && r[0] === s) r[2] = a; else R.push([s, a, a]); } return R; };
  const nm = (s) => "سورة " + esc(Q[s - 1].n);
  const one = ([s, a, b]) => a === 1 && b === Q[s - 1].a.length ? nm(s) + " كاملة" : a === b ? `${nm(s)}، الآية ${ar(a)}` : `${nm(s)}، من الآية ${ar(a)} إلى ${ar(b)}`;
  const range = (L) => { const R = segs(L), z = R[R.length - 1]; return !R.length ? "يوم مراجعة لما سبق" : R.length < 4 ? R.map(one).join("، ثم ") : `من ${nm(R[0][0])}، الآية ${ar(R[0][1])}، إلى ${nm(z[0])}، الآية ${ar(z[2])}`; };

  let K = "k", D = null, sure = 0;
  const tabs = () => `<div class="lv wtb" role="group" aria-label="نوع الخطة"><a class="btn${K === "k" ? " gold" : ""}" href="#khatma">ختمة القرآن</a><a class="btn${K === "h" ? " gold" : ""}" href="#hifz">حفظ القرآن</a></div>`;

  function choose() {
    const kh = K === "k";
    $("#wdB").innerHTML = tabs() + `<h2 class="big">${kh ? "اختم القرآن بخطة سهلة" : "احفظ القرآن بخطة يومية"}</h2>
      <ol class="stp"><li>اختر المدة.</li><li>افتح هذه الصفحة كل يوم، فتجد وردك جاهزًا ${kh ? "للقراءة" : "للحفظ"}.</li><li>إذا أكملته فاضغط «${kh ? "قرأته" : "حفظته"}»، فيظهر لك ورد الغد.</li></ol>
      <p class="mid">${kh ? "وإذا توقفت في وسط الورد فالمس الآية التي وصلت إليها، وسنرجعك إليها." : "المقدار محسوب على المصحف المتداول: ٦٠٤ صفحات، في كل صفحة ١٥ سطرًا."}</p>
      ${kh ? `<label class="wsl">أبدأ من الجزء <select id="wdJ">${JUZ.map((x, i) => `<option value="${i}">${ar(i + 1)}</option>`).join("")}</select></label>` : `<label class="wsl">أبدأ من <select id="wdO"><option value="0">أول المصحف: الفاتحة ثم البقرة</option><option value="1">السور القصيرة: الفاتحة ثم الناس</option></select></label>`}
      <h3 class="wh">في كم من الوقت؟</h3><div class="wpl">${(kh ? KH : HF).map((x) => `<button type="button" data-n="${x[0]}"><b>${x[1]}</b><span>${kh ? x[2] : "نحو " + amount(x[0]) + " كل يوم"}</span></button>`).join("")}</div>
      ${kh ? "" : `<form class="wsl" id="wdM">أو خلال <input inputmode="numeric" maxlength="3" aria-label="عدد الأشهر" placeholder="١٨"> شهرًا <button class="btn">احسب</button></form><p class="mid" id="wdE" role="status"></p>`}`;
    const start = (n) => { const j = kh ? +$("#wdJ").value : 0, d = Math.floor(j * n / 30); mem(K, { n, o: kh ? 0 : +$("#wdO").value, d, t: day() - d, p: 0 }); D = null; draw(); scrollTo(0, 0); };
    $(".wpl").onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) start(+b.dataset.n); };
    if (!kh) $("#wdM").onsubmit = (e) => { e.preventDefault(); const m = +en($("#wdM input").value); if (m < 1 || m > 120) { $("#wdE").textContent = "اكتب عدد الأشهر، من ١ إلى ١٢٠."; return; } const n = Math.round(m * 365 / 12); $("#wdE").innerHTML = `نحو ${amount(n)} كل يوم. <button type="button" class="btn gold">ابدأ بهذه الخطة</button>`; $("#wdE button").onclick = () => start(n); };
  }

  async function draw() {
    const P = plan(K), k = K; if (!Q) { $("#wdB").innerHTML = tabs() + '<p class="wait">جارٍ التحميل…</p>'; try { await load(); } catch (e) { $("#wdB").innerHTML = tabs() + '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد فتح الصفحة.</p>'; return; } if (k !== K) return; }
    if (!P) return choose();
    if (!D || D.k !== K + P.n + P.o) { D = split(P); D.k = K + P.n + P.o; }
    const kh = K === "k", L = D[P.d], lag = day() - P.t - P.d, pc = Math.round(P.d / P.n * 100); sure = 0;
    const end = `<p class="wctl">${P.d ? '<button class="btn" data-w="back">تراجع عن آخر ورد</button>' : ""}<button class="btn" data-w="new">خطة جديدة</button></p>`;
    if (!L) { $("#wdB").innerHTML = tabs() + `<section class="wtd"><h2>${kh ? "ختمت القرآن" : "أتممت حفظ القرآن"}</h2><p>تقبّل الله منك. أكملت ${N(P.n, WRD)}.</p></section>` + end; return; }
    const R = segs(L), old = kh ? [] : D.slice(Math.max(0, P.d - 7), P.d).filter((x) => x.length).reverse();
    const mk = P.p && L.some((x) => x[0] === P.p[0] && x[1] === P.p[1]) ? P.p : null;
    const st = lag > 0 ? `${lag === 1 ? "فاتك ورد واحد" : lag === 2 ? "فاتك وردان" : "فاتك " + N(lag, WRD)}. اقرأ وردين في اليوم حتى تلحق، أو <button type="button" class="lnk" data-w="fix">رتّب المواعيد من اليوم</button>.` : lag < 0 ? "أتممت ورد اليوم. هذا هو الورد التالي، ولك أن تبدأ به الآن أو غدًا." : "هذا ورد اليوم.";
    $("#wdB").innerHTML = tabs() + `<section class="wtd"><small>الورد ${ar(P.d + 1)} من ${ar(P.n)}</small><h2>${range(L)}</h2><div class="wbr" role="img" aria-label="أنجزت ${ar(pc)} بالمئة"><i style="width:${pc}%"></i></div><p>${st}</p><p class="wen">${kh ? "تختم" : "تتمّ الحفظ"} إن شاء الله يوم ${date(day() + P.n - P.d - (lag < 0 ? 0 : 1))}</p>${mk ? `<button class="btn gold" data-w="go">أكمل من الآية ${ar(mk[1])}</button>` : ""}</section>
      ${old.length ? `<details class="wrv"><summary>راجع ما حفظته في الأيام السابقة</summary>${old.map((x) => `<a href="#q-${x[0][0]}-${x[0][1]}">${range(x)}</a>`).join("")}</details>` : ""}
      ${L.length ? `<p class="mid whn">${kh ? "إذا توقفت فالمس الآية التي وصلت إليها." : 'المس الآية لتستمع إليها أو تقرأ تفسيرها. <button type="button" class="btn" data-w="hide" aria-pressed="false">أخفِ النص لأختبر حفظي</button>'}</p>` : ""}
      <div id="wdT">${R.map(([s, a, b]) => `<h3>${nm(s)}</h3>${a === 1 && s !== 1 && s !== 9 ? `<p class="bsm">${esc(Q[0].a[0])}</p>` : ""}<p class="mus">${Q[s - 1].a.slice(a - 1, b).map((t, i) => `<span data-a="${s}-${a + i}"${mk && mk[0] === s && mk[1] === a + i ? ' class="wq"' : ""}>${esc(t)} <span class="no">\u06DD${ar(a + i)}</span></span>`).join(" ")}</p>`).join("")}</div>
      <p class="cen"><button class="btn gold big" data-w="done">${L.length ? (kh ? "قرأته" : "حفظته") : "راجعت"}</button></p>${end}<p id="wdN" role="status" hidden></p>`;
  }
  let tm = 0;
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#wdB")) return; const P = plan(K), w = e.target.closest("[data-w]"), a = e.target.closest("[data-a]"), top = () => { draw(); scrollTo(0, 0); };
    if (!P) return;
    if (a) { const [s, y] = a.dataset.a.split("-").map(Number), T = $("#wdT"); if (T.classList.contains("hid")) { a.classList.toggle("on"); return; }
      P.p = [s, y]; mem(K, P); T.querySelectorAll(".wq").forEach((x) => x.classList.remove("wq")); a.classList.add("wq"); const n = $("#wdN"); n.innerHTML = `حُفظ موضعك عند الآية ${ar(y)} <a href="#q-${s}-${y}">استمع وتفسير</a>`; n.hidden = false; clearTimeout(tm); tm = setTimeout(() => (n.hidden = true), 5000); return; }
    if (!w) return; const x = w.dataset.w;
    if (x === "done") { P.d++; P.p = 0; mem(K, P); top(); }
    if (x === "back") { P.d--; P.p = 0; mem(K, P); top(); }
    if (x === "fix") { P.t = day() - P.d; mem(K, P); draw(); }
    if (x === "go") { const m = $("#wdT .wq"); if (m) m.scrollIntoView({ block: "center" }); }
    if (x === "hide") { const h = $("#wdT").classList.toggle("hid"); w.setAttribute("aria-pressed", h); w.textContent = h ? "أظهر النص" : "أخفِ النص لأختبر حفظي"; $("#wdT").querySelectorAll(".on").forEach((y) => y.classList.remove("on")); }
    if (x === "new") { if (!sure) { sure = 1; w.textContent = "اضغط مرة ثانية لتترك هذه الخطة"; return; } mem(K, 0); top(); }
  });
  // الواجهة: ورد اليوم إذا كانت عنده خطة ولم يكمل ورد اليوم
  const due = () => { for (const k of ["k", "h"]) { const P = plan(k); if (P && P.d < P.n && P.d <= day() - P.t) return { h: k === "k" ? "#khatma" : "#hifz", l: k === "k" ? "ختمتك:" : "حفظك:", s: `الورد ${ar(P.d + 1)} من ${ar(P.n)}` }; } return null; };
  window.WIRD = { open(h) { K = h === "hifz" ? "h" : "k"; draw(); }, due, split: async (P) => (await load(), split(P)), amount, N, DAY, ar, en, load, day, date };
})();
