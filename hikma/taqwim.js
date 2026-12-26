// التاريخ الهجري والمناسبات (#taqwim). تعديل اليوم من صفحة الإدارة، ويصل لكل الزوار ضمن قائمة برنامج الاستلام
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const HM = ["محرّم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  const GM = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"], WD = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  /* المناسبات الهجرية: [الشهر، اليوم، الاسم، ملاحظة]. اليوم ٣٠ يعني آخر يوم من الشهر. بلا وصف مذهب، وما اختلف فيه يُذكر تاريخه الآخر. كتبها Claude ليراجعها الشيخ */
  const OC = [
    [1, 1, "رأس السنة الهجرية"], [1, 1, "استشهاد الخليفة عمر بن الخطاب", "وفي رواية: أواخر ذي الحجة"], [1, 9, "تاسوعاء"], [1, 10, "يوم عاشوراء، واستشهاد الإمام الحسين وأصحابه في كربلاء"], [1, 25, "استشهاد الإمام علي زين العابدين", "وفي رواية: ١٢ محرّم"],
    [2, 7, "استشهاد الإمام الحسن المجتبى", "وفي رواية: ٢٨ صفر"], [2, 20, "أربعين الإمام الحسين"], [2, 28, "وفاة النبي محمد صلى الله عليه وآله", "وفي رواية: ١٢ ربيع الأول"], [2, 30, "استشهاد الإمام علي الرضا"],
    [3, 1, "ليلة المبيت، وبداية الهجرة النبوية"], [3, 8, "استشهاد الإمام الحسن العسكري"], [3, 12, "المولد النبوي الشريف", "وفي رواية: ١٧ ربيع الأول"], [3, 17, "المولد النبوي الشريف، ومولد الإمام جعفر الصادق", "وفي رواية المولد النبوي: ١٢ ربيع الأول"],
    [4, 8, "مولد الإمام الحسن العسكري", "وفي رواية: ١٠ ربيع الآخر"], [4, 11, "ذكرى الشيخ عبد القادر الكيلاني"],
    [5, 5, "مولد السيدة زينب"], [5, 13, "استشهاد السيدة فاطمة الزهراء", "وفي رواية: ٣ جمادى الآخرة"],
    [6, 3, "استشهاد السيدة فاطمة الزهراء", "وفي رواية: ١٣ جمادى الأولى"], [6, 20, "مولد السيدة فاطمة الزهراء"], [6, 22, "وفاة الخليفة أبي بكر الصديق"],
    [7, 1, "مولد الإمام محمد الباقر"], [7, 3, "استشهاد الإمام علي الهادي"], [7, 10, "مولد الإمام محمد الجواد"], [7, 13, "مولد الإمام علي بن أبي طالب"], [7, 15, "وفاة السيدة زينب"], [7, 25, "استشهاد الإمام موسى الكاظم"], [7, 27, "الإسراء والمعراج، والمبعث النبوي الشريف"],
    [8, 3, "مولد الإمام الحسين"], [8, 4, "مولد أبي الفضل العباس"], [8, 5, "مولد الإمام علي زين العابدين"], [8, 15, "ليلة النصف من شعبان، ومولد الإمام المهدي"],
    [9, 1, "أول شهر رمضان المبارك"], [9, 10, "وفاة السيدة خديجة أم المؤمنين"], [9, 15, "مولد الإمام الحسن المجتبى"], [9, 17, "غزوة بدر الكبرى"], [9, 17, "وفاة السيدة عائشة أم المؤمنين"], [9, 19, "جرح الإمام علي في محراب الكوفة، ومن ليالي القدر"], [9, 20, "فتح مكة"], [9, 21, "استشهاد الإمام علي بن أبي طالب، ومن ليالي القدر"], [9, 23, "من ليالي القدر"], [9, 27, "ليلة القدر على المشهور عند كثير من المسلمين"],
    [10, 1, "عيد الفطر المبارك"], [10, 8, "ذكرى هدم قبور البقيع"], [10, 15, "غزوة أحد", "وفي رواية: ٧ شوال"], [10, 25, "استشهاد الإمام جعفر الصادق"],
    [11, 1, "مولد السيدة فاطمة المعصومة"], [11, 11, "مولد الإمام علي الرضا"], [11, 30, "استشهاد الإمام محمد الجواد"],
    [12, 7, "استشهاد الإمام محمد الباقر"], [12, 8, "يوم التروية"], [12, 9, "يوم عرفة"], [12, 10, "عيد الأضحى المبارك"], [12, 11, "أيام التشريق، إلى الثالث عشر"], [12, 18, "عيد الغدير"], [12, 18, "استشهاد الخليفة عثمان بن عفان"], [12, 24, "يوم المباهلة"]];
  // المناسبات المسيحية الثابتة: [الشهر، اليوم، الاسم، ملاحظة]
  const CH = [[1, 1, "رأس السنة الميلادية"], [1, 6, "عيد الدنح (الغطاس)"], [1, 7, "عيد الميلاد بحسب التقويم الشرقي"], [2, 2, "تقدمة السيد المسيح إلى الهيكل"], [3, 25, "عيد البشارة"], [8, 6, "عيد التجلي"], [8, 15, "عيد انتقال السيدة العذراء"], [9, 14, "عيد الصليب"], [11, 1, "عيد جميع القديسين"], [12, 25, "عيد ميلاد السيد المسيح"]];
  // المتنقلة: بعدد الأيام من عيد القيامة
  const MV = [[-69, "بداية صوم نينوى (الباعوثا)"], [-48, "بداية الصوم الكبير"], [-7, "أحد الشعانين (السعانين)"], [-3, "خميس الفصح"], [-2, "الجمعة العظيمة"], [0, "عيد القيامة"], [39, "عيد الصعود"], [49, "عيد العنصرة"]];
  const D = (y, m, d) => new Date(y, m - 1, d, 12), add = (t, n) => { const x = new Date(t); x.setDate(x.getDate() + n); return x; }, dd = (a, b) => Math.round((D(b.getFullYear(), b.getMonth() + 1, b.getDate()) - D(a.getFullYear(), a.getMonth() + 1, a.getDate())) / 864e5);
  const iso = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return D(y, Math.floor(n / 31), n % 31 + 1); }
  function easterE(y) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, n = d + e + 114; return add(D(y, Math.floor(n / 31), n % 31 + 1), 13); } // حتى سنة 2099

  /* الهجري: يوم معروف يحدده المدير، ثم نعدّ منه، وطول كل شهر من تقويم أم القرى. بلا تحديد: أم القرى ناقص يوم، وهو المعمول به هنا في العراق */
  let A = null, UQ = null; const LEN = {};
  const uq = (t) => { UQ = UQ || new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }); const p = UQ.formatToParts(t), g = (k) => parseInt(p.find((x) => x.type === k).value, 10); return { y: g("year"), m: g("month"), d: g("day") }; };
  function mlen(y, m) {
    const k = y + "/" + m; if (LEN[k]) return LEN[k]; let t = new Date(), h = uq(t); t = add(t, Math.round(((y - h.y) * 12 + m - h.m) * 29.53 + 15 - h.d));
    for (let i = 0; i < 6; i++) { h = uq(t); if (h.y === y && h.m === m) break; t = add(t, h.y * 12 + h.m < y * 12 + m ? 10 : -10); }
    let L = uq(t).d; for (let i = 1; i < 18; i++) { const q = uq(add(t, i)); if (q.m !== m) break; L = q.d; } return (LEN[k] = L > 29 ? 30 : 29);
  }
  function shift({ y, m, d }, k) {
    while (k > 0) { const L = Math.max(mlen(y, m), d); if (d + k <= L) { d += k; k = 0; } else { k -= L - d + 1; d = 1; if (++m > 12) { m = 1; y++; } } }
    while (k < 0) { if (d + k >= 1) { d += k; k = 0; } else { k += d; if (--m < 1) { m = 12; y--; } d = mlen(y, m); } } return { y, m, d };
  }
  const hij = (t) => { if (!A) return uq(add(t, -1)); const p = A.g.split("-").map(Number); return shift({ y: A.y, m: A.m, d: A.d }, dd(D(...p), t)); };
  const last = (h) => h.d >= mlen(h.y, h.m);
  const hT = (h) => `${ar(h.d)} ${HM[h.m - 1]} ${ar(h.y)} هـ`, gT = (t) => `${ar(t.getDate())} ${GM[t.getMonth()]} ${ar(t.getFullYear())}`;
  // مناسبات يوم: من التقويمين
  function of(t) {
    const h = hij(t), R = OC.filter((o) => o[0] === h.m && (o[1] === h.d || (o[1] === 30 && h.d === 29 && last(h)))).map((o) => [o[2], o[3], 0]), y = t.getFullYear();
    CH.forEach((c) => { if (c[0] === t.getMonth() + 1 && c[1] === t.getDate()) R.push([c[2], c[3], 1]); });
    const n = dd(easter(y), t); MV.forEach((v) => { if (v[0] === n) R.push([v[1], "", 1]); }); if (dd(easterE(y), t) === 0 && dd(easter(y), t)) R.push(["عيد القيامة بحسب التقويم الشرقي", "", 1]);
    return R;
  }
  const li = (t, x, soon) => `<li${x[2] ? ' class="ch2"' : ""}><b>${esc(x[0])}</b><small>${WD[t.getDay()]} ${x[2] ? gT(t) : `${hT(hij(t))}، ${gT(t)}`}${x[1] ? `. ${esc(x[1])}` : ""}</small>${soon === undefined ? "" : `<em>${soon === 0 ? "اليوم" : soon === 1 ? "غدًا" : soon === 2 ? "بعد يومين" : "بعد " + ar(soon) + (soon < 11 ? " أيام" : " يومًا")}</em>`}</li>`;
  function strip() {
    const E = $("#hij"); if (!E) return; const t = new Date(); let h; try { h = hij(t); } catch (e) { E.hidden = true; return; }
    const o = of(t); E.innerHTML = `<span>${WD[t.getDay()]} ${hT(h)}</span>${o.length ? `<b>${esc(o[0][0])}</b>` : `<i>${gT(t)}</i>`}`; E.hidden = false;
  }
  let tab = "next";
  function draw() {
    const t = new Date(), o = of(t), B = $("#tqB"); $("#tqD").textContent = `${WD[t.getDay()]} ${hT(hij(t))}`; $("#tqG").textContent = gT(t);
    $("#tqO").innerHTML = o.map((x) => `<p>${esc(x[0])}</p>`).join("") || "<p>لا توجد مناسبة مسجّلة اليوم.</p>";
    document.querySelectorAll("#tqT button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.q === tab));
    if (tab === "next") { const L = []; for (let i = 0; i < 366 && L.length < 14; i++) { const u = add(t, i); of(u).forEach((x) => L.push(li(u, x, i))); } B.innerHTML = `<ul class="tq">${L.join("")}</ul>`; return; }
    const M = {}, H = tab === "h"; // سنة كاملة من أول الشهر الحالي
    let u = H ? add(t, 1 - hij(t).d) : D(t.getFullYear(), t.getMonth() + 1, 1); const K = [];
    for (let i = 0; i < 366; i++, u = add(u, 1)) { const h = H && hij(u), k = H ? `${HM[h.m - 1]} ${ar(h.y)}` : `${GM[u.getMonth()]} ${ar(u.getFullYear())}`; if (!M[k]) { if (K.length > 11) break; M[k] = []; K.push(k); } of(u).forEach((x) => { if (!!x[2] !== H) M[k].push(li(u, x)); }); }
    B.innerHTML = K.filter((k) => M[k].length).map((k) => `<h3>${k}</h3><ul class="tq">${M[k].join("")}</ul>`).join("");
  }
  // قيمة المدير: تعليق منشور على الكتاب الوهمي «hijri»، ولا ينشره إلا صاحب مفتاح الإدارة
  const ok = (v) => v && /^\d{4}-\d\d-\d\d$/.test(v.g) && v.y > 1400 && v.y < 1600 && v.m > 0 && v.m < 13 && v.d > 0 && v.d < 31 ? { g: v.g, y: +v.y, m: +v.m, d: +v.d } : null;
  const read = (s) => { const m = String(s).match(/^hijri (\d{4}-\d\d-\d\d) (\d{4})-(\d{1,2})-(\d{1,2})$/); return m && ok({ g: m[1], y: +m[2], m: +m[3], d: +m[4] }); };
  const set = (v) => { A = v; try { v ? localStorage.setItem("hikma_hij", JSON.stringify(v)) : localStorage.removeItem("hikma_hij"); } catch (e) {} strip(); if (document.body.dataset.at === "taqwim") draw(); };
  try { A = ok(JSON.parse(localStorage.getItem("hikma_hij"))); } catch (e) {}
  $("#tqT").onclick = (e) => { const q = e.target.dataset.q; if (q) { tab = q; draw(); } };
  strip(); let day = iso(new Date()); addEventListener("visibilitychange", () => { const n = iso(new Date()); if (!document.hidden && n !== day) { day = n; strip(); if (document.body.dataset.at === "taqwim") draw(); } });
  window.TAQWIM = {
    // أسماء مناسبات يوم هجري ثابت
    occ: (m, d) => OC.filter((o) => o[0] === m && o[1] === d).map((o) => o[2]),
    open: draw, hij, of, easter, easterE, hT, read,
    got(c) { if (!Array.isArray(c)) return; const L = c.filter((m) => m.b === "hijri" && read(m.x)).sort((a, b) => b.t - a.t); set(L.length ? read(L[0].x) : null); },
    // تقديم اليوم أو تأخيره: نص الرسالة التي تحفظ اليوم الجديد
    move(h, k) { if (k < 0 && h.d === 1) { let { y, m } = h; if (--m < 1) { m = 12; y--; } return { y, m, d: mlen(y, m) }; } if (k > 0 && h.d >= 30) { let { y, m } = h; if (++m > 12) { m = 1; y++; } return { y, m, d: 1 }; } return { ...h, d: h.d + k }; },
    text: (h) => `hijri ${iso(new Date())} ${h.y}-${h.m}-${h.d}`,
  };
})();
