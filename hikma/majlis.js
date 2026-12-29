// «مجلسي»: تحضير المجلس للخطيب، ووضع المنبر، وسجل المجالس، وجدول المواسم. كل شيء في الجهاز فقط (hikma_majlis)
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const nrm = (s) => String(s || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();
  const SEC = ["الآية", "الموضوع", "الرواية", "القصة", "الأبيات", "المصيبة", "النعي"], KEY = "hikma_majlis", CODE = "MAJLISI1:";
  const HM = ["محرّم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"], GM = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"], WD = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const N = (n, w) => n === 1 ? w[0] : n === 2 ? w[1] : ar(n) + " " + (n % 100 > 2 && n % 100 < 11 ? w[2] : w[3]);
  // العدّاد يمنع تكرار الرقم في مواعيد تُضاف دفعة واحدة
  let idN = Math.floor(Math.random() * 1296); const id = () => Date.now().toString(36) + ((idN = (idN + 1) % 1296) + 1296).toString(36);
  // إصدار ٧٧ وما قبله كان يكرر الرقم نادرًا، فيضيع موعد عند الاسترجاع: المكرر يأخذ رقمًا ثابتًا مشتقًا من رقمه
  const uniq = (L) => { const H = new Set(); return L.map((x) => { let i = x.id, n = 1; while (H.has(i)) i = x.id.slice(0, 20) + "x" + n++; H.add(i); return i === x.id ? x : { ...x, id: i }; }); };

  /* البيانات: m المجالس، r ما قُرئ، b الحجوزات. ما لا يُفهم يُترك، ولا يُدخل إلى الصفحة شيء بلا تنظيف */
  const S = (x, n) => (typeof x === "string" ? x.slice(0, n) : ""), A = (x) => (Array.isArray(x) ? x : []), okId = (x) => typeof x === "string" && /^[a-z0-9]{4,24}$/.test(x);
  const clean = (d) => ({
    m: uniq(A(d && d.m).filter((x) => x && okId(x.id)).map((x) => ({ id: x.id, t: S(x.t, 80) || "مجلس", k: S(x.k, 80), d: Math.min(240, Math.max(5, +x.d || 45)), s: A(x.s).filter(Boolean).slice(0, 30).map((s) => ({ n: S(s.n, 40) || "قسم", i: A(s.i).filter((i) => i && typeof i.x === "string").map((i) => ({ x: S(i.x, 60000), s: S(i.s, 300), h: /^#[\w-]+$/.test(i.h) ? i.h : "", q: i.q ? 1 : 0 })) })), u: +x.u || 0 }))),
    r: uniq(A(d && d.r).filter((x) => x && okId(x.id) && /^\d{4}-\d\d-\d\d$/.test(x.g)).map((x) => ({ id: x.id, m: okId(x.m) ? x.m : "", t: S(x.t, 80), k: S(x.k, 80), p: S(x.p, 80), g: x.g }))),
    b: uniq(A(d && d.b).filter((x) => x && okId(x.id) && (/^\d{4}-\d\d-\d\d$/.test(x.g) || (x.h && x.h.y > 1400 && x.h.y < 1600 && x.h.m > 0 && x.h.m < 13 && x.h.d > 0 && x.h.d < 31))).map((x) => ({ id: x.id, g: /^\d{4}-\d\d-\d\d$/.test(x.g) ? x.g : "", h: x.h ? { y: +x.h.y, m: +x.h.m, d: +x.h.d, l: x.h.l ? 1 : 0 } : null, t: /^\d\d:\d\d$/.test(x.t) ? x.t : "20:00", n: Math.min(240, Math.max(10, +x.n || 45)), p: S(x.p, 80), m: okId(x.m) ? x.m : "", o: S(x.o, 200) }))),
  });
  let D; const load = () => { try { D = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { D = clean(null); } }; load();
  // المجالس المحفوظة قبل الإصدار ٨٦: يُضاف لها قسم «النعي» بعد «المصيبة» مرة واحدة
  try { if (!localStorage.getItem("hikma_mj_nai")) { let c = 0; D.m.forEach((m) => { const i = m.s.findIndex((s) => s.n === "المصيبة"); if (i >= 0 && !m.s.some((s) => s.n === "النعي")) { m.s.splice(i + 1, 0, { n: "النعي", i: [] }); c = 1; } }); if (c) localStorage.setItem(KEY, JSON.stringify(D)); localStorage.setItem("hikma_mj_nai", "1"); } } catch (e) { /* ذاكرة ممتلئة: يُعاد في الفتح القادم */ }
  // إذا لم يتسع الجهاز نخبر الخطيب، ولا نُظهر أنه حُفظ
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { note("لم يُحفظ آخر تغيير: ذاكرة المتصفح ممتلئة. أرسل نسخة احتياطية، ثم احذف مجالس قديمة.", 1); return false; } };
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); const T = document.activeElement; if (page && !(T && T.closest("#mj"))) draw(); } });
  const get = (i) => D.m.find((x) => x.id === i), full = (m) => m.s.filter((s) => s.i.some((i) => i.x.trim()));
  const make = (t) => { const m = { id: id(), t: t || "مجلس جديد", k: "", d: 45, s: SEC.map((n) => ({ n, i: [] })), u: Date.now() }; D.m.unshift(m); return m; };
  const touch = (m) => { m.u = Date.now(); return save(); };

  const NT = document.createElement("p"); NT.id = "mjN"; NT.setAttribute("role", "status"); NT.hidden = true; document.body.append(NT); let nt = 0, n0 = 0; addEventListener("hashchange", () => { if (Date.now() - n0 > 700) NT.hidden = true; });
  function note(t, bad, html) { if (html) NT.innerHTML = html; else NT.textContent = t; NT.className = bad ? "bad" : ""; NT.hidden = false; n0 = Date.now(); clearTimeout(nt); nt = setTimeout(() => (NT.hidden = true), bad ? 9000 : 5000); }

  /* التاريخ */
  const at = (g) => { const [y, m, d] = g.split("-").map(Number); return new Date(y, m - 1, d, 12); }, iso = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`, add = (t, n) => { const x = new Date(t); x.setDate(x.getDate() + n); return x; }, today = () => at(iso(new Date()));
  const hij = (t) => { try { return TAQWIM.hij(t); } catch (e) { return null; } };
  // اليوم الميلادي ليوم هجري، بحسب تقويم المكتبة المعتمد اليوم. فإذا قُدّم الشهر أو أُخّر تحرّك الموعد معه
  const memo = {};
  function gOf(h) {
    const n0 = hij(today()); if (!n0) return ""; const K = [h.y, h.m, h.d, n0.y, n0.m, n0.d, iso(new Date())].join(); if (memo[K]) return memo[K];
    let t = add(today(), Math.round(((h.y - n0.y) * 12 + h.m - n0.m) * 29.53 + h.d - n0.d)); const v = (x) => (x.y * 12 + x.m) * 40 + x.d, w = v(h);
    for (let i = 0; i < 8 && v(hij(t)) > w; i++) t = add(t, -1); for (let i = 0; i < 8 && v(hij(t)) < w; i++) t = add(t, 1);
    return (memo[K] = iso(t)); // اليوم ٣٠ في شهر ناقص يصير أول الشهر التالي
  }
  // ليلة السابع هي مساء اليوم السادس. وما بعد منتصف الليل يقع في اليوم نفسه
  const day = (b) => { if (!b.h) return b.g; const g = gOf(b.h); return !g ? "" : b.h.l && b.t >= "04:00" ? iso(add(at(g), -1)) : g; };
  const hT = (h) => `${ar(h.d)} ${HM[h.m - 1]} ${ar(h.y)}`, gT = (t) => `${WD[t.getDay()]} ${ar(t.getDate())} ${GM[t.getMonth()]} ${ar(t.getFullYear())}`;
  const both = (g) => { const t = at(g), h = hij(t); return `${gT(t)}${h ? `، ${hT(h)} هـ` : ""}`; };
  const tT = (t) => { const [h, m] = t.split(":").map(Number); return `${ar(h % 12 || 12)}:${ar(String(m).padStart(2, "0"))} ${h < 12 ? "صباحًا" : "مساءً"}`; };
  const mins = (b) => { const [h, m] = b.t.split(":").map(Number); return Math.round((at(day(b)) - at("2020-01-01")) / 864e5) * 1440 + h * 60 + m; };
  const line = (b) => `${b.h ? `${b.h.l ? "ليلة" : "يوم"} ${hT(b.h)}، ` : ""}${gT(at(day(b)))}، ${tT(b.t)}`;
  // التعارض: مجلسان يتداخل وقتهما، أو بينهما أقل من نصف ساعة
  const clash = (b, L) => L.filter((x) => x.id !== b.id && day(x)).map((x) => { const p = mins(b), q = mins(x), gap = p < q ? q - p - b.n : p - q - x.n; return gap < 0 ? [x, 1] : gap < 30 ? [x, 0, gap] : null; }).filter(Boolean);
  const cSay = ([x, hard, gap]) => `${hard ? "يتعارض مع" : `بينه وبينه ${gap ? N(gap, ["دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة"]) : "لا وقت"}:`} مجلس ${x.p || "بلا مكان"}، ${tT(x.t)}`;
  // هل قُرئ هذا الموضوع في هذا المكان؟
  const same = (m, r) => r.m === m.id || (nrm(m.k) && nrm(r.k) === nrm(m.k)), here = (a, b) => nrm(a) && nrm(a) === nrm(b);
  const before = (m, p) => (m ? D.r.filter((r) => same(m, r) && here(r.p, p)).sort((a, b) => (a.g < b.g ? 1 : -1)) : []);
  const bSay = (m, p) => { const L = before(m, p); return L.length ? `قرأت هذا الموضوع في هذا المكان من قبل: ${both(L[0].g)}${L.length > 1 ? `، وعدد المرات ${ar(L.length)}` : ""}.` : ""; };
  const places = () => [...new Map([...D.r, ...D.b].map((x) => x.p.trim()).filter(Boolean).map((p) => [nrm(p), p])).values()];
  const pl = () => `<datalist id="mjP">${places().map((p) => `<option value="${esc(p)}">`).join("")}</datalist>`;

  /* إضافة نص من صفحات القراءة: نص مُحدّد، أو الآية أو الرواية المفتوحة */
  // «تراجع» بعد كل إضافة أو حذف مجلس: يعيد المجالس كما كانت قبلها
  const undo = (was, t) => { note("", 0, `${t} <button class="btn" data-undo>تراجع</button>`); clearTimeout(nt); nt = setTimeout(() => (NT.hidden = true), 12000); NT.querySelector("[data-undo]").onclick = () => { const h = page.slice(7); D = clean(JSON.parse(was)); save(); if (page) { if (h.length > 3 && !get(h) && page.startsWith("majlis-") && page !== "majlis-jadwal" && page !== "majlis-sijil") location.hash = "majlis"; else draw(); } setTimeout(() => note("رجع كل شيء كما كان."), 60); }; };
  const G = document.createElement("dialog"); G.id = "mjA"; document.body.append(G); let X = null, last = "";
  // كتب النعي داخل «مجلسي»: القصيدة منها تنزل في قسم «النعي» رأسًا، وكتابا المقتل لقسم «المصيبة»
  const NB = [["nassar", "النصاريات"], ["abuhubb", "مراثي أبو الحب"], ["anwar", "الأنوار القدسية"]], MB = [["ashura", "المقتل يوم عاشوراء"], ["arbain", "مقتل الأربعين"], ["muqarram", "مقتل المقرّم"], ["khwarizmi", "مقتل الخوارزمي"], ["muthir", "مثير الأحزان"], ["luhuf", "اللهوف"]], isN = (h) => /^#h-(?:nassar|anwar|abuhubb)-/.test(h || ""), isQ = (h) => /^#h-(?:ashura|arbain)-/.test(h || "");
  const bks = (B) => `<div class="acts nbk">${B.map(([k, n]) => `<a class="btn" href="#hb-${k}">${n}</a>`).join("")}</div>`;
  const tgt = () => get(last) || [...D.m].sort((a, b) => b.u - a.u)[0];
  const secOf = (m, n) => { let s = m.s.find((y) => y.n === n); if (!s) { s = { n, i: [] }; const j = n === "النعي" ? m.s.findIndex((y) => y.n === "المصيبة") : -1; j < 0 ? m.s.push(s) : m.s.splice(j + 1, 0, s); } return s; };
  function direct(x) {
    const was = JSON.stringify(D), m = tgt(), n = isQ(x.h) ? "المصيبة" : "النعي", s = secOf(m, n), go = `<a href="#majlis-${m.id}">افتح المجلس</a>`; last = m.id; getSelection().removeAllRanges();
    if (s.i.some((y) => y.x === x.t)) { D = clean(JSON.parse(was)); return note("", 0, `${isQ(x.h) ? "هذا النص موجود" : "هذه الأبيات موجودة"} في «${esc(m.t)}» من قبل. ${go}`); }
    s.i.push({ x: x.t, s: x.s, h: x.h, q: 0 }); if (touch(m)) undo(was, `نزل في «${esc(m.t)}»، قسم ${n}. ${go}`); else D = clean(JSON.parse(was));
  }
  // المقتل كاملًا: كل مشهد نص مستقل في «المصيبة» مع مصدره، بترتيبه. الموجود لا يتكرر
  const cut = (T) => ({ t: T.filter((x) => !x.startsWith("المصدر: ")).join("\n"), s: (T.find((x) => x.startsWith("المصدر: ")) || "").slice(8) });
  async function whole(k) {
    let I, F; try { I = (await HADITH.get(`../ilm/${k}.json`)).map((x, i) => [x, i]).filter(([x]) => x[4] >= 0); F = await Promise.all([...new Set(I.map(([x]) => x[4]))].map((n) => HADITH.get(`../ilm/${k}/${n}.json`))); } catch (e) { return note("تعذّر التحميل. تأكد من الإنترنت ثم حاول من جديد.", 1); }
    const was = JSON.stringify(D), b = MB.find((x) => x[0] === k)[1], m = tgt() || make(b), s = secOf(m, "المصيبة"), go = `<a href="#majlis-${m.id}">افتح المجلس</a>`; last = m.id;
    const L = I.map(([x, i]) => { const p = cut(F[x[4]][x[5]].filter((y) => typeof y === "string")); return { x: p.t, s: `${b}، ${x[1]}. ${p.s}`.slice(0, 300), h: `#h-${k}-${i}`, q: 0 }; }), mine = (y) => L.some((z) => z.x === y.x), at = s.i.findIndex(mine), c = L.filter((z) => !s.i.some((y) => y.x === z.x)).length;
    if (!c) { D = clean(JSON.parse(was)); return note("", 0, `«${b}» كله موجود في «${esc(m.t)}» من قبل. ${go}`); }
    s.i = s.i.filter((y) => !mine(y)); s.i.splice(at < 0 ? s.i.length : at, 0, ...L);
    if (touch(m)) undo(was, `نزل في «${esc(m.t)}»، قسم المصيبة: ${N(c, ["مشهد واحد", "مشهدان", "مشاهد", "مشهدًا"])}. ${go}`); else D = clean(JSON.parse(was));
  }
  // في صفحة القصيدة أو المشهد: يلمس الخطيب الأبيات، أو يأخذ القصيدة كاملة
  function naiBar() {
    const W = $("#hT"); const Q = isQ(location.hash); if (!Q && !isN(location.hash)) return; const E = document.createElement("div"); E.id = "naiB"; W.append(E); W.classList.add("nai"); if (Q) W.querySelectorAll("p").forEach((p) => p.textContent.startsWith("المصدر: ") && p.classList.add("src"));
    const V = () => [...W.querySelectorAll("p:not(.pg):not(.wait):not(.src)")], K = () => V().filter((p) => p.classList.contains("pk"));
    const paint = () => { const n = K().length, m = tgt(); E.innerHTML = `<small>${n ? "" : Q ? "المس الفقرات التي تريدها، أو خذ المشهد أو المقتل كله. " : "المس الأبيات التي تريدها، أو خذ القصيدة كاملة. "}${m ? `إلى «${esc(m.t)}»، قسم ${Q ? "المصيبة" : "النعي"}` : "إلى مجلس جديد"}</small><div class="acts"><button class="btn gold" data-n="go">${n ? `أضف ${N(n, Q ? ["فقرة واحدة", "فقرتين", "فقرات", "فقرة"] : ["بيتًا واحدًا", "بيتين", "أبيات", "بيتًا"])} إلى مجلسي` : Q ? "المشهد إلى مجلسي" : "القصيدة كاملة إلى مجلسي"}</button>${Q && !n ? '<button class="btn" data-n="all">المقتل كله</button>' : ""}${n ? '<button class="btn" data-n="no">ألغِ الاختيار</button>' : ""}${D.m.length > 1 ? '<button class="btn" data-n="other">مجلس آخر</button>' : ""}</div>`; };
    const pick = () => { const k = K(), L = k.length ? k : V(), h = W.querySelector("h2").textContent, H = W.querySelector("h3").textContent; let g = L[0]; while (g && g.className !== "pg") g = g.previousElementSibling; const pg = g ? "، ص " + g.textContent.replace(/\D*([٠-٩]+).*/, "$1") : (H.match(/، ص [٠-٩]+/) || [""])[0]; return { t: L.map((p) => p.textContent).join("\n"), s: `${H.split("، ")[0]}، ${h}${Q ? ". " + W.querySelector(".src").textContent.slice(8) : pg}`.slice(0, 300), h: location.hash.split("-").slice(0, 3).join("-") + (k.length ? "-" + V().indexOf(L[0]) : ""), q: 0 }; };
    const clear = () => { K().forEach((p) => p.classList.remove("pk")); paint(); };
    W.onclick = (e) => {
      if (!E.isConnected) return; const p = e.target.closest("#hT > p:not(.pg):not(.src)"), b = e.target.closest("[data-n]"); if (b) { const n = b.dataset.n; if (n === "no") return clear(); if (n === "all") return whole(location.hash.split("-")[1]); const x = pick(); if (n === "other") return choose(x, 1); choose(x); return clear(); }
      if (p && !document.body.classList.contains("mnon") && String(getSelection()).trim().length < 2) { p.classList.toggle("pk"); paint(); }
    }; paint();
  }
  // نعي يناسب مصيبة هذا المجلس، وإلا فموضوعه. وكل ضغطة تأتي بقطعة لم تنزل بعد
  async function auto(m) {
    try { [T20, NAI] = await Promise.all([HADITH.get("../majlis20.json"), HADITH.get("../nai.json")]); } catch (e) { return note("تعذّر التحميل. تأكد من الإنترنت ثم حاول من جديد.", 1); }
    const M = m.s.filter((s) => s.n === "المصيبة").flatMap((s) => s.i).map((i) => i.x), t = T20.flatMap((x) => x.m).find((x) => M.includes(x[1])), i = T20.findIndex((x) => x.t === m.k), j = t ? whomT(t[0]) : M.join("").trim() ? whomT(M.join(" ")) : whom(i), was = JSON.stringify(D), s = secOf(m, "النعي"), x = NAI[j].n.find((y) => !s.i.some((z) => z.x === y[1]));
    if (!x) return note(`نزلت كل قطع ${NAI[j].t} المعدّة. اختر غيرها من كتب النعي.`); s.i.push({ x: x[1], s: `${x[0]}، ${x[2]}`.slice(0, 300), h: x[3], q: 0 });
    if (touch(m)) { open = m.s.indexOf(s); keep(); undo(was, `نزل في قسم النعي: ${esc(NAI[j].t)}.`); } else D = clean(JSON.parse(was));
  }
  function choose(x, ask) {
    if (!x || !x.t) return note("اختر آية أو نصًا أولًا.", 1); if ((isN(x.h) || isQ(x.h)) && D.m.length && !ask) return direct(x); X = x; if (!get(last)) last = D.m[0] ? D.m[0].id : "";
    const sug = x.q ? "الآية" : /^#h-(?:bukhari|muslim|abudawud|tirmidhi|nasai|majah|kafi|faqih|tahdhib|istibsar|bihar)/.test(x.h) ? "الرواية" : isN(x.h) ? "النعي" : /^#h-(?:ashura|arbain|muthir|luhuf|muqarram|khwarizmi)-/.test(x.h) ? "المصيبة" : "", list = () => { const m = get($("#mjAm") ? $("#mjAm").value : last), s = m ? m.s : SEC.map((n) => ({ n, i: [] })); $("#mjAs").innerHTML = s.map((y, i) => `<button class="btn${y.n === sug ? " gold" : ""}" data-s="${i}">${esc(y.n)}</button>`).join(""); };
    G.innerHTML = `<div class="mh"><h3>أضفه إلى مجلسي</h3><button class="btn" data-x aria-label="أغلق">✕</button></div><blockquote${x.q ? ' class="mus"' : ""}>${esc(x.t.length > 260 ? x.t.slice(0, x.t.lastIndexOf(" ", 260)) + "…" : x.t)}</blockquote><small>${esc(x.s)}</small>
      <label><span>المجلس</span>${D.m.length ? `<select id="mjAm">${D.m.map((m) => `<option value="${m.id}"${m.id === last ? " selected" : ""}>${esc(m.t)}</option>`).join("")}<option value="">مجلس جديد…</option></select>` : ""}<input id="mjAn" maxlength="80" placeholder="اسم المجلس الجديد، مثل: ليلة ٧ محرم"${D.m.length ? " hidden" : ""} /></label>
      <p>اختر القسم، فيُضاف النص مع مصدره:</p><div class="op" id="mjAs"></div>`;
    const v = x.q && /^#q-(\d+)-(\d+)$/.exec(x.h || ""); if (v) G.querySelector("small").insertAdjacentHTML("afterend", '<p class="cen"><button class="btn gold big" data-prep>حضّر لي مجلسًا كاملًا من هذه الآية</button> <button class="btn" data-prep="more">أختار نصوصه بنفسي</button></p>'), (X.v = [+v[1], +v[2]]);
    G.className = ""; list(); if ($("#mjAm")) $("#mjAm").onchange = (e) => { $("#mjAn").hidden = !!e.target.value; list(); if (!e.target.value) $("#mjAn").focus(); }; if (!G.open) G.showModal();
  }
  G.onclick = (e) => {
    if (e.target === G || e.target.closest("[data-x]")) return G.close(); const g = e.target.closest("[data-prep]"); if (g) return prep(X.v, $("#mjAm") ? $("#mjAm").value : "", !g.dataset.prep); const b = e.target.closest("[data-s]"); if (!b || !X) return;
    const was = JSON.stringify(D), m = get($("#mjAm") && $("#mjAm").value) || make($("#mjAn").value.trim()), s = m.s[+b.dataset.s]; if (!s) return;
    s.i.push({ x: X.t, s: X.s, h: X.h || "", q: X.q ? 1 : 0 }); last = m.id; X = null; G.close(); getSelection().removeAllRanges();
    if (touch(m)) undo(was, `أُضيف إلى «${esc(m.t)}»، قسم ${esc(s.n)}. <a href="#majlis-${m.id}">افتح المجلس</a>`); else D = clean(JSON.parse(was));
  };
  addEventListener("hashchange", () => { if (G.open) G.close(); });

  /* المجلس الجاهز: من آية أو موضوع. النصوص كلها من كتب المكتبة (majlis20.json من .dev/hikma/majalis20.py)، والخطيب يغيّر الموضوع ويختار ويكتب */
  const KIN = [["q", "القصة", "قصص"], ["b", "الأبيات", "أبيات"], ["m", "المصيبة", "مصائب"], ["n", "النعي", "نعي"]]; let P = null, T20, FH, QS, NAI;
  // النعي بحسب المعصوم لا الموضوع (nai.json).
  const src = (k) => (k === "n" ? NAI : T20), whom = (i) => whomT(i >= 0 && T20[i].m[0] ? T20[i].m[0][0] : ""), whomT = (t) => { const g = NAI.map((x, j) => [x.w.split("|").map((w) => t.indexOf(w)).filter((p) => p >= 0).sort((a, b) => a - b)[0], j]).filter((x) => x[0] >= 0).sort((a, b) => a[0] - b[0])[0]; return g ? g[1] : NAI.findIndex((x) => /الحسين/.test(x.t)); };
  const topicOf = (m) => { if (!m || !m.k) return ""; const i = T20.findIndex((x) => x.t === m.k && x.v.length), f = FH.findIndex((x) => x[0] === m.k); return i >= 0 ? "t" + i : f >= 0 ? "f" + f : ""; };
  const load4 = async () => { [T20, FH, QS, NAI] = await Promise.all([HADITH.get("../majlis20.json"), HADITH.get("../fahm.json"), HADITH.get("../quran/q.json").then((x) => x.s), HADITH.get("../nai.json")]); };
  // auto: يختار الموضوع بضغطة فينزل المجلس كاملًا. وبدونها تفتح لوحة الاختيار المفصّلة
  async function prep(v, to, auto) {
    const me = (P = { v, auto: !!auto, to: to || "", nm: "", t: "", own: "", tf: QURAN.T.some((t) => t[0] === mem()) ? mem() : "jalalayn", on: new Set(), man: new Set(), g: {}, mine: "", taf: null });
    G.className = "prep"; G.innerHTML = `${hd}<p>جارٍ التحضير…</p>`; if (!G.open) G.showModal();
    try { await load4(); } catch (e) { if (P === me) G.innerHTML = `${hd}<p>تعذّر التحميل. تأكد من الإنترنت ثم حاول من جديد.</p><button class="btn gold" data-pr="again">حاول من جديد</button>`; return; }
    if (P !== me || !G.open) return; let how = "";
    // من داخل مجلس: نبدأ بموضوعه وآيته ليكتمل ما ينقصه، والموجود لا يتكرر
    const m = !v && get(P.to), kt = topicOf(m);
    if (kt) { const q = m.s.flatMap((s) => s.i).map((i) => /^#q-(\d+)-(\d+)$/.exec(i.h || "")).find(Boolean); P.t = kt; if (q && QS[q[1] - 1] && QS[q[1] - 1].a[q[2] - 1]) { P.v = [+q[1], +q[2]]; P.mv = 1; } }
    else if (v) {
      const [s, a] = v, at = (L) => L.findIndex((y) => y[0] === s && y[1] === a), best = (L, f) => L.map((x, i) => [at(f(x)), i]).filter((x) => x[0] >= 0).sort((x, y) => x[0] - y[0])[0], tx = QS[s - 1].a[a - 1].replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
      const i = best(T20, (x) => x.v), w = i ? null : T20.map((x, j) => [x.w && new RegExp(x.w[1]).test(tx) ? x.w[0] : -1, j]).filter((x) => x[0] >= 0).sort((x, y) => x[0] - y[0])[0], f = i || w ? null : best(FH, (x) => x[3]);
      P.t = i || w ? "t" + (i || w)[1] : f ? "f" + f[1] : ""; how = i ? "" : w ? "اقترحنا هذا الموضوع من لفظ الآية، فغيّره إن كان غيره أنسب." : "";
      if (!P.t) how = "لم نجد لهذه الآية موضوعًا جاهزًا. اختر موضوعًا من القائمة، أو اكتب موضوعك.";
    } else P.t = auto ? "" : "t0";
    P.how = how; if (!auto) topic(); else if (P.t) build(); else pickT();
  }
  const pickT = () => { G.innerHTML = `${hd}${P.how ? '<p class="mjw">لم نجد لهذه الآية موضوعًا جاهزًا، فاختر أقرب موضوع إليها.</p>' : ""}<p>اختر الموضوع، فينزل المجلس كاملًا:</p><div class="mjk">${T20.map((x, i) => (x.v.length ? `<button class="btn" data-tp="t${i}">${esc(x.t)}</button>` : "")).join("")}</div><p class="cen"><button class="btn" data-pr="more">موضوع آخر، أو أختار النصوص بنفسي</button></p>`; G.scrollTop = 0; };
  async function build() { const me = P; G.innerHTML = `${hd}<p>جارٍ التحضير…</p>`; await topic(); if (P === me && G.open) put(); }
  const mem = () => { try { return JSON.parse(localStorage.getItem("hikma_q_t")) || ""; } catch (e) { return ""; } };
  const hd = '<div class="mh"><h3>حضّر مجلسًا</h3><button class="btn" data-x aria-label="أغلق">✕</button></div>';
  const tp = () => (P.t[0] === "t" ? T20[+P.t.slice(1)] : null), fh = () => (P.t[0] === "f" ? [FH[+P.t.slice(1)]] : tp() ? FH.filter((x) => tp().f.includes(x[0])) : []), tn = () => (P.t === "own" ? P.own.trim() : tp() ? tp().t : fh()[0] ? fh()[0][0] : "");
  // آيات الموضوع: آية الخطيب أولًا ثم ثلاث من آياته
  const vs = () => { const L = P.v ? [P.v] : [], o = tp() ? tp().v : fh()[0] ? fh()[0][3] : []; o.forEach((y) => { if (L.length < (P.v ? 4 : 6) && !L.some((z) => z[0] === y[0] && z[1] === y[1])) L.push(y); }); return L; };
  const vk = (y) => `v:${y[0]}:${y[1]}`, vsrc = ([s, a]) => `سورة ${QS[s - 1].n}، الآية ${ar(a)}`, v1 = () => vs().find((y) => P.on.has(vk(y)));
  function topic() {
    const i = P.t[0] === "t" ? +P.t.slice(1) : -1, L = vs(); P.on = new Set(P.man); if (L[0]) P.on.add(vk(L[0])); P.on.add("taf"); if (fh()[0] && fh()[0][4][0]) P.on.add("h:0");
    KIN.forEach(([k]) => { if (k === "n") { const j = (P.g.n = NAI.length ? whom(i) : -1); if (j >= 0) P.on.add(`n:${j}:0`); return; } P.g[k] = i; if (i >= 0 && T20[i][k][0]) P.on.add(`${k}:${i}:0`); }); const W = tafsir(); if (!P.auto) paint(); return W;
  }
  async function tafsir() {
    const y = v1(), p = P, k = P.tf; P.taf = null; if (!y) return; const key = (P.tk = k + y); let L = null, u = k, why = "";
    const load = async (k) => { try { const I = (await HADITH.get(`../quran/${k}.json`))[y[0]] || [], E = I.filter((e) => e[0] <= y[1] && y[1] <= e[1]), L = []; for (const e of E) L.push(...(await HADITH.get(`../quran/${k}/${y[0]}-${e[2]}.json`))[e[3]]); return L; } catch (e) { return 0; } }, has = (L) => L && L.some((x) => x.trim());
    // تفسير لا يشرح هذه الآية (القمي في ثلث القرآن) أو لم يُحمَّل: نأخذ غيره ونقول ذلك، فلا يبقى قسم «الموضوع» فارغًا
    L = await load(k); if (!has(L)) { const g = QURAN.T.find((x) => x[0] === k)[4]; for (const o of L === 0 ? ["jalalayn"] : [...(g ? ["safi", "majma", "tibyan"] : []), "jalalayn"]) { if (o === k) continue; const Z = await load(o); if (has(Z)) { why = L === 0 ? "تعذّر تحميل" : "لا يوجد شرح مستقل لهذه الآية في"; L = Z; u = o; break; } } }
    if (P !== p || P.tk !== key) return; let t = "", cut = 0; if (L) for (const x of L) { const z = x.replace(/\{\s*([^{}]*?)\s*\}/g, "«$1»").trim(); if (t.length + z.length > 3e4) { cut = 1; break; } t += (t ? "\n" : "") + z; }
    const T = QURAN.T.find((x) => x[0] === u), O = QURAN.T.find((x) => x[0] === k), nm = (T) => (/^تفسير/.test(T[1]) ? T[1] : "تفسير " + T[1]); P.taf = L === 0 ? { e: 1 } : { x: t, cut, why: why && `${why} «${nm(O)}»، فأخذنا لك من «${nm(T)}».`, s: `${nm(T)}، ${T[2]}، ${vsrc(y)}`, h: `#ts-${u}-${y[0]}-${y[1]}` }; const E = $("#mjpT"); if (E) E.innerHTML = tafH(); count();
  }
  const words = (t) => N(t.split(/\s+/).filter(Boolean).length, ["كلمة واحدة", "كلمتان", "كلمات", "كلمة"]);
  const row = (k, n, t, s, o = {}) => `<div class="mjp"><label><input type="checkbox" data-k="${k}"${P.on.has(k) ? " checked" : ""} /><span>${n ? `<b>${esc(n)}</b>` : ""}${o.q ? `<i class="mus">${esc(t)}</i>` : o.b ? `<i class="bt">${esc(t)}</i>` : ""}<small>${esc(s)}</small></span></label>${o.q || o.b ? "" : `<details><summary>اقرأ النص (${words(t)})</summary><p>${esc(t)}</p></details>`}</div>`;
  const tafH = () => (!v1() ? "<p>اختر آية أولًا.</p>" : !P.taf ? "<p>جارٍ تحميل التفسير…</p>" : P.taf.e ? '<p>تعذّر تحميل التفسير. تأكد من الإنترنت. <button class="btn" data-pr="taf">حاول من جديد</button></p>' : !P.taf.x ? "<p>لا يوجد في هذا الكتاب تفسير مستقل لهذه الآية. اختر تفسيرًا آخر.</p>" : (P.taf.why ? `<p class="mjw">${esc(P.taf.why)}</p>` : "") + row("taf", "", P.taf.x, P.taf.s) + (P.taf.cut ? "<p>هذا التفسير طويل، فأخذنا أوله فقط.</p>" : ""));
  function kin([k, n, w]) {
    if (k === "n" && !NAI.length) return ""; const X = src(k), g = P.g[k], L = g >= 0 ? X[g][k].map((_, i) => `${k}:${g}:${i}`) : [], O = [...P.on].filter((x) => x[0] === k && x[1] === ":" && !L.includes(x)), it = (key) => { const [, a, b] = key.split(":"), x = X[a][k][b]; return k === "b" || k === "n" ? row(key, x[0], x[1], x[2], { b: 1 }) : row(key, x[0], x[1], x[2]); };
    return `<section><h4>${n}</h4>${O.concat(L).map(it).join("") || `<p>لا توجد هنا ${w} معدّة لهذا الموضوع بعد. خذها من موضوع آخر${k === "b" ? "، أو اكتبها بنفسك" : ""}.</p>`}
      <label><span>${k === "n" ? "نعي مَن؟" : w + " من موضوع آخر"}</span><select id="mjp-${k}" data-g="${k}">${k === "n" ? "" : '<option value="-1">اختر الموضوع</option>'}${X.map((x, i) => (x[k].length ? `<option value="${i}"${i === g ? " selected" : ""}>${esc(x.t)}</option>` : "")).join("")}</select></label>
      ${k === "b" ? `<label><span>أو اكتب أبياتك هنا</span><textarea id="mjpB" rows="3" maxlength="9000" placeholder="كل بيت في سطر">${esc(P.mine)}</textarea></label>` : ""}</section>`;
  }
  function paint() {
    const f = document.activeElement && document.activeElement.id, y = G.scrollTop, op = (v, n) => `<option value="${v}"${v === P.t ? " selected" : ""}>${esc(n)}</option>`, H = fh().flatMap((x) => x[4]), used = new Set(T20.flatMap((x) => x.f));
    G.innerHTML = `${hd}<label><span>الموضوع</span><select id="mjpK">${P.t ? "" : '<option value="">اختر الموضوع</option>'}<option value="own"${P.t === "own" ? " selected" : ""}>أكتب موضوعي بنفسي</option><optgroup label="مواضيع كاملة">${T20.map((x, i) => (x.v.length ? op("t" + i, x.t) : "")).join("")}</optgroup><optgroup label="مواضيع فيها آيات وروايات فقط">${FH.map((x, i) => (used.has(x[0]) ? "" : op("f" + i, x[0]))).join("")}</optgroup></select>${P.t === "own" ? `<input id="mjpO" maxlength="80" aria-label="موضوعك" placeholder="اكتب موضوعك، مثل: حق الجار" value="${esc(P.own)}" />` : ""}</label>${P.how ? `<p class="mjw">${P.how}</p>` : ""}<p>اخترنا لك من كل قسم نصًا. غيّر العلامات كما تحب، وكل قسم ينزل في مكانه.</p>
      <section><h4>الآية</h4>${vs().map((v) => row(vk(v), "", QS[v[0] - 1].a[v[1] - 1], vsrc(v), { q: 1 })).join("") || "<p>اختر موضوعًا لتظهر آياته.</p>"}</section>
      <section><h4>التفسير</h4><label><span>من أي تفسير؟</span><select id="mjpF">${QURAN.T.map((t) => `<option value="${t[0]}"${t[0] === P.tf ? " selected" : ""}>${esc(t[1])}، ${esc(t[2])}</option>`).join("")}</select></label><div id="mjpT">${tafH()}</div></section>
      <section><h4>الرواية</h4>${H.map((h, i) => row("h:" + i, "", h[1], h[2])).join("") || "<p>لا توجد روايات معدّة لهذا الموضوع. تستطيع أن تضيفها من كتب الحديث.</p>"}</section>${KIN.map(kin).join("")}
      <section><h4>أين نضعه؟</h4><label><span>المجلس</span><select id="mjpM"><option value="">مجلس جديد</option>${D.m.map((m) => `<option value="${m.id}"${m.id === P.to ? " selected" : ""}>${esc(m.t)}</option>`).join("")}</select>${P.to ? "" : `<input id="mjpN" maxlength="80" aria-label="اسم المجلس الجديد" placeholder="${esc(tn() || "اسم المجلس")}" value="${esc(P.nm)}" />`}</label></section>
      <div class="mjgo"><button class="btn gold big" data-pr="go"></button></div>`;
    count(); G.scrollTop = y; if (f && document.getElementById(f)) document.getElementById(f).focus({ preventScroll: true });
  }
  // المختار بترتيب الشاشة: [القسم، النص]
  function picks() {
    const L = []; vs().forEach((v) => { if (P.on.has(vk(v))) L.push([0, { x: QS[v[0] - 1].a[v[1] - 1], s: vsrc(v), h: `#q-${v[0]}-${v[1]}`, q: 1 }]); });
    if (P.on.has("taf") && P.taf && P.taf.x) L.push([1, { x: P.taf.x, s: P.taf.s, h: P.taf.h, q: 0 }]); fh().flatMap((x) => x[4]).forEach((h, i) => { if (P.on.has("h:" + i)) L.push([2, { x: h[1], s: h[2].slice(0, 300), h: h[0], q: 0 }]); });
    KIN.forEach(([k], j) => { [...P.on].filter((x) => x[0] === k && x[1] === ":").forEach((key) => { const [, a, b] = key.split(":"), x = src(k)[a][k][b]; L.push([3 + j, { x: x[1], s: ((k === "b" || k === "n" ? x[0] + "، " : "") + x[2]).slice(0, 300), h: x[3], q: 0 }]); }); if (k === "b" && P.mine.trim()) L.push([4, { x: P.mine.trim(), s: "", h: "", q: 0 }]); }); return L;
  }
  const count = () => { const b = G.querySelector("[data-pr=go]"); if (!b) return; const n = picks().length, w = P.on.has("taf") && v1() && !P.taf; b.disabled = !n || w; b.textContent = w ? "جارٍ تحميل التفسير…" : n ? `أضف المختار: ${N(n, ["نص واحد", "نصان", "نصوص", "نصًا"])}` : "لم تختر شيئًا"; };
  function put() {
    const L = picks(); if (!L.length) return; const was = JSON.stringify(D), m = get(P.to) || make((P.nm.trim() || tn()).slice(0, 80)); let n = 0;
    L.forEach(([i, x]) => { const s = secOf(m, SEC[i]); if (P.auto && s.i.length) return; if (!s.i.some((y) => y.x === x.x)) { s.i.push(x); n++; } }); if (!m.k) m.k = tn().slice(0, 80); last = m.id; G.close(); getSelection().removeAllRanges();
    if (touch(m)) { open = -1; if (page === "majlis-" + m.id) draw(); else location.hash = "majlis-" + m.id; const say = !P.auto ? `نزل في «${esc(m.t)}» ${N(n, ["نص واحد", "نصان", "نصوص", "نصًا"])}، كل نص في قسمه.` : `المجلس جاهز.${P.taf && P.taf.e ? " إلا التفسير، فقد تعذّر تحميله." : ""}`, no = P.auto ? "ليس عندنا نص معدّ للأقسام الفارغة." : "هذه النصوص موجودة في المجلس من قبل."; setTimeout(() => (n ? undo(was, say) : note(no)), 60); } else D = clean(JSON.parse(was));
  }
  // «بدّله بغيره»: النص التالي من الموضوع نفسه. والآية يتبدّل معها تفسيرها
  async function swap(m, j, k) {
    const s = m.s[j], i = s.i[k]; try { await load4(); } catch (e) { return note("تعذّر التحميل. تأكد من الإنترنت ثم حاول من جديد.", 1); }
    if (s.i[k] !== i) return; const was = JSON.stringify(D), t = topicOf(m), kn = (KIN.find((x) => x[1] === s.n) || [])[0], no = () => note("ليس عندنا غيره معدًّا لهذا الموضوع."), ti = t[0] === "t" ? +t.slice(1) : -1;
    const next = (L, x) => { const at = L.findIndex((y) => y.x === x); for (let n = 1; n <= L.length; n++) { const y = L[(at + n) % L.length]; if (!s.i.some((z) => z.x === y.x)) return y; } }, taf = async (v, tf) => { P = { v, tf, t: "", auto: true, on: new Set([vk(v), "taf"]), man: new Set(), g: {}, mine: "", taf: null }; await tafsir(); return P.taf && P.taf.x ? { x: P.taf.x, s: P.taf.s, h: P.taf.h, q: 0, why: P.taf.why } : null; };
    let y, more = "";
    if (kn) { const X = src(kn), g = X.findIndex((o) => o[kn].some((z) => z[1] === i.x)), a = g >= 0 ? g : kn === "n" ? whom(ti) : ti; if (a < 0) return no(); y = next(X[a][kn].map((z) => ({ x: z[1], s: ((kn === "b" || kn === "n" ? z[0] + "، " : "") + z[2]).slice(0, 300), h: z[3], q: 0 })), i.x); }
    else if (s.n === "الرواية") { P = { t }; let L = fh(); if (!L.some((f) => f[4].some((h) => h[1] === i.x))) { const f = FH.find((f) => f[4].some((h) => h[1] === i.x)); if (f) L = [f]; } y = next(L.flatMap((f) => f[4]).map((h) => ({ x: h[1], s: h[2].slice(0, 300), h: h[0], q: 0 })), i.x); }
    else if (s.n === "الآية") {
      const o = /^#q-(\d+)-(\d+)$/.exec(i.h || ""), at = (L) => o && L.some((z) => z[0] === +o[1] && z[1] === +o[2]); P = { t }; let L = tp() ? tp().v : fh()[0] ? fh()[0][3] : []; if (!L.length) L = (T20.find((z) => at(z.v)) || {}).v || (FH.find((f) => at(f[3])) || [])[3] || [];
      y = next(L.map(([a, b]) => ({ x: QS[a - 1].a[b - 1], s: vsrc([a, b]), h: `#q-${a}-${b}`, q: 1, v: [a, b] })), i.x);
      if (y && o) for (const z of m.s) for (let n = 0; n < z.i.length; n++) { const c = /^#ts-(\w+)-(\d+)-(\d+)$/.exec(z.i[n].h || ""); if (c && c[2] === o[1] && c[3] === o[2]) { const T = await taf(y.v, c[1]); if (T) { delete T.why; z.i[n] = T; more = " ومعها تفسيرها"; } else more = "، وبقي التفسير القديم لأن الجديد تعذّر تحميله"; } }
      if (y) delete y.v;
    } else {
      const c = /^#ts-(\w+)-(\d+)-(\d+)$/.exec(i.h || ""); if (!c) return no(); const n0 = QURAN.T.findIndex((z) => z[0] === c[1]);
      for (let n = 1; n < QURAN.T.length && !y; n++) { const T = await taf([+c[2], +c[3]], QURAN.T[(n0 + n) % QURAN.T.length][0]); if (T && !T.why && !s.i.some((z) => z.x === T.x)) { delete T.why; y = T; more = "، من " + esc(T.s.split("، ")[0]); } }
    }
    if (!y) return no(); if (s.i[k] !== i || cur() !== m) { D = clean(JSON.parse(was)); return; }
    s.i[k] = y; if (touch(m)) { open = j; keep(); undo(was, `تبدّل النص${more}.`); } else D = clean(JSON.parse(was));
  }
  G.addEventListener("click", (e) => { const w = e.target.closest("[data-tp]"); if (w && P) { P.t = w.dataset.tp; return build(); } const b = e.target.closest("[data-pr]"); if (!b || !P) return; const a = b.dataset.pr; if (a === "more") { P.auto = false; if (!P.t && !P.v) P.t = "t0"; topic(); G.scrollTop = 0; } if (a === "again") prep(P.v, P.to, P.auto); if (a === "taf") { tafsir(); $("#mjpT").innerHTML = tafH(); } if (a === "go") put(); });
  G.addEventListener("change", (e) => {
    const t = e.target; if (!P || !G.classList.contains("prep")) return;
    if (t.dataset.k) { const k = t.dataset.k, was = String(v1()); if (t.checked) { P.on.add(k); if (/^[qbmn]:/.test(k)) P.man.add(k); } else { P.on.delete(k); P.man.delete(k); } if (k[0] === "v" && String(v1()) !== was) { tafsir(); $("#mjpT").innerHTML = tafH(); } return count(); }
    if (t.id === "mjpK") { P.t = t.value; if (P.mv) P.v = P.mv = null; P.how = /^f/.test(P.t) ? "هذا الموضوع فيه آيات وروايات فقط، ولم نُعدّ له قصصًا وأبياتًا ومصائب بعد. خذها من موضوع آخر إن شئت." : ""; topic(); if (P.t === "own") $("#mjpO").focus(); }
    if (t.id === "mjpF") { P.tf = t.value; P.on.add("taf"); tafsir(); $("#mjpT").innerHTML = tafH(); count(); } if (t.dataset.g) { P.g[t.dataset.g] = +t.value; paint(); } if (t.id === "mjpM") { P.to = t.value; paint(); }
  });
  G.addEventListener("input", (e) => { const t = e.target; if (!P) return; if (t.id === "mjpB") { P.mine = t.value; count(); } if (t.id === "mjpO") { P.own = t.value; const I = $("#mjpN"); if (I) I.placeholder = P.own.trim() || "اسم المجلس"; } if (t.id === "mjpN") P.nm = t.value; });

  /* الصفحات */
  let page = "", open = -1, more = -1, sure = "", form = null, tab = "next";
  const R = () => $("#mj");
  const tabs = (k) => `<div class="mjt" role="group" aria-label="أقسام مجلسي">${[["majlis", "مجالسي"], ["majlis-jadwal", "المواعيد"], ["majlis-sijil", "ما قرأته"]].map(([h, n]) => `<a class="btn${h === k ? " gold" : ""}" href="#${h}"${h === k ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</div>`;
  const card = (b, C) => { const m = get(b.m), c = clash(b, C), w = m ? bSay(m, b.p) : ""; return `<div class="mjc"><b>${esc(b.p || "بلا مكان")}</b><span>${line(b)}، ${N(b.n, ["دقيقة", "دقيقتان", "دقائق", "دقيقة"])}</span>${m ? `<a href="#majlis-${m.id}">${esc(m.t)}</a>` : ""}${b.o ? `<small>${esc(b.o)}</small>` : ""}${c.map((x) => `<p class="mjw">${esc(cSay(x))}</p>`).join("")}${w ? `<p class="mjw">${esc(w)}</p>` : ""}<div class="acts"><button class="btn" data-a="bed" data-i="${b.id}">عدّل</button>${m ? `<button class="btn" data-a="done" data-m="${m.id}" data-i="${b.id}">قرأته</button>` : ""}<button class="btn" data-a="bdel" data-i="${b.id}">${sure === b.id ? "اضغط مرة ثانية للحذف" : "احذف"}</button></div></div>`; };
  const coming = () => { const t = iso(new Date()); return D.b.map((b) => [b, day(b)]).filter((x) => x[1] >= t).sort((a, b) => mins(a[0]) - mins(b[0])).map((x) => x[0]); };

  function home() {
    const n = coming()[0];
    return tabs("majlis") + `<p class="cen"><button class="btn gold big" data-a="quick">حضّر لي مجلسًا</button></p><p class="cen"><button class="btn" data-a="new">مجلس فارغ أكتبه بنفسي</button></p>
      ${n ? `<section class="mjn"><small>موعدك القادم</small><b>${esc(n.p || "بلا مكان")}</b><span>${line(n)}</span>${get(n.m) ? `<a class="btn" href="#majlis-${n.m}">${esc(get(n.m).t)}</a>` : ""}</section>` : ""}
      ${D.m.length ? `<div class="mjl">${[...D.m].sort((a, b) => b.u - a.u).map((m) => { const f = full(m).length, r = D.r.filter((x) => x.m === m.id).length; return `<div class="mjc"><a class="mjo" href="#majlis-${m.id}"><b>${esc(m.t)}</b><span>${m.k ? esc(m.k) + "، " : ""}${f ? N(f, ["قسم واحد جاهز", "قسمان جاهزان", "أقسام جاهزة", "قسمًا جاهزًا"]) : "لم يُكتب فيه شيء بعد"}${r ? `، قرأته ${N(r, ["مرة واحدة", "مرتين", "مرات", "مرة"])}` : ""}</span></a>${f ? `<a class="btn gold" href="#minbar-${m.id}">اصعد المنبر</a>` : ""}<button class="btn mjdel" data-a="hdel" data-i="${m.id}" aria-label="احذف المجلس: ${esc(m.t)}">${sure === m.id ? "اضغط مرة ثانية للحذف" : "احذف المجلس"}</button></div>`; }).join("")}</div>`
        : `<ol class="stp"><li>اضغط «حضّر لي مجلسًا» واختر الموضوع، فينزل المجلس كاملًا.</li><li>إن لم يعجبك نص فاضغط «بدّله بغيره».</li><li>وقت المجلس اضغط «اصعد المنبر».</li></ol>`}
      <section class="mjb"><h3>كتب النعي والمقتل</h3><p>افتح القصيدة أو المشهد، والمس ما تريده منه، ثم «أضف إلى مجلسي». تنزل القصيدة في قسم النعي، والمقتل في قسم المصيبة. ومن أي كتاب آخر: حدّد النص ثم «أضفه إلى مجلسي».</p>${bks([...NB, ...MB])}${SAWT.maqtal()}</section>
      <section class="mjb"><h3>نسخة احتياطية</h3><p>مجالسك محفوظة في هذا الجهاز وحده، وتزول إذا حُذف التطبيق أو مُسحت بيانات المتصفح. أرسل نسخة منها إلى نفسك بالواتساب.</p><div class="acts"><button class="btn gold" data-a="out"${D.m.length + D.r.length + D.b.length ? "" : " disabled"}>أرسل نسخة</button><button class="btn" data-a="in">استرجع نسخة</button></div><div id="mjI"></div></section>`;
  }

  const secs = (m) => m.s.map((s, j) => `<details class="mjs" data-j="${j}"${j === open ? " open" : ""}><summary><b>${esc(s.n)}</b><small>${s.i.length ? N(s.i.length, ["نص واحد", "نصان", "نصوص", "نصًا"]) : "فارغ"}</small></summary><div>
      ${s.i.map((i, k) => `<div class="mji">${i.s ? `<small>${i.h ? `<a href="${esc(i.h)}">${esc(i.s)}</a>` : esc(i.s)}</small>` : ""}<div class="acts">${i.h && SEC.includes(s.n) ? `<button class="btn gold" data-a="swap" data-k="${k}">بدّله بغيره</button>` : ""}${s.i.length > 1 ? `<button class="btn" data-a="up" data-k="${k}"${k ? "" : " disabled"}>قدّم</button><button class="btn" data-a="down" data-k="${k}"${k < s.i.length - 1 ? "" : " disabled"}>أخّر</button>` : ""}<button class="btn" data-a="idel" data-k="${k}">${sure === j + "-" + k ? "اضغط مرة ثانية للحذف" : "احذف هذا النص"}</button></div>${i.q ? `<p class="mus">${esc(i.x)}</p>` : `<textarea data-f="x" data-k="${k}" rows="3" aria-label="النص">${esc(i.x)}</textarea>`}</div>`).join("")}
      ${s.n === "النعي" ? `<p class="nbt">اختر قصيدة من كتب النعي، فتنزل هنا وحدها:</p>${bks(NB)}<button class="btn gold" data-a="auto">اختر لي نعيًا يناسب المصيبة</button>` : s.n === "المصيبة" ? `<p class="nbt">اختر من كتب المقتل، فينزل المشهد هنا:</p>${bks(MB)}` : ""}
      <button class="btn" data-a="write">اكتب نصًا هنا</button>
      <details class="mjmo"${more === j ? " open" : ""}><summary>خيارات القسم</summary><div class="acts mjsm"><button class="btn" data-a="sup"${j ? "" : " disabled"}>ارفع القسم</button><button class="btn" data-a="sdown"${j < m.s.length - 1 ? "" : " disabled"}>أنزل القسم</button><button class="btn" data-a="sname">غيّر اسمه</button><button class="btn" data-a="sdel">${sure === "s" + j ? "اضغط مرة ثانية للحذف" : "احذف القسم"}</button></div><div class="mjx"></div></details></div></details>`).join("");
  function one(m) {
    const f = full(m).length, L = D.r.filter((r) => same(m, r)).sort((a, b) => (a.g < b.g ? 1 : -1)), w = full(m).reduce((n, s) => n + s.i.reduce((a, i) => a + i.x.split(/\s+/).filter(Boolean).length, 0), 0);
    const gap = SEC.some((n) => !m.s.some((s) => s.n === n && s.i.some((i) => i.x.trim())));
    return `<p class="cen">${f ? `<a class="btn gold big" href="#minbar-${m.id}">اصعد المنبر</a>` : ""}${gap ? ` <button class="btn${f ? "" : " gold big"}" data-a="fill">${f ? "املأ الأقسام الفارغة" : "املأه لي من موضوع"}</button>` : ""}</p>
      <details class="mjmo mjnm"${f ? "" : " open"}><summary>اسم المجلس ومدته</summary><label class="mjf"><span>اسم المجلس</span><input data-f="t" maxlength="80" value="${esc(m.t)}" /></label><div class="mj2"><label class="mjf"><span>موضوعه (اختياري)</span><input data-f="k" maxlength="80" value="${esc(m.k)}" placeholder="مثل: الصبر" /></label><label class="mjf"><span>مدته بالدقائق</span><input data-f="d" inputmode="numeric" maxlength="3" value="${ar(m.d)}" /></label></div></details>
      ${w ? `<p class="mid">افتح أي قسم لتقرأه أو تبدّله.</p><p class="mid" id="mjW">النص المكتوب ${N(w, ["كلمة واحدة", "كلمتان", "كلمات", "كلمة"])}، وقراءته بلا شرح نحو ${N(Math.max(1, Math.round(w / 110)), ["دقيقة واحدة", "دقيقتين", "دقائق", "دقيقة"])}.</p>` : `<p class="mid">افتح أي قسم واكتب فيه، أو أضف إليه من كتب المكتبة. والقسم الفارغ لا يظهر على المنبر.</p>`}
      <div id="mjS">${secs(m)}</div><p class="cen"><button class="btn" data-a="prep">أضف نصوصًا من موضوع</button> <button class="btn" data-a="sadd">أضف قسمًا آخر</button></p><div id="mjSN"></div>
      <section class="mjb"><h3>بعد المجلس</h3><div class="acts"><button class="btn gold" data-a="done" data-m="${m.id}">قرأته</button><button class="btn" data-a="book" data-m="${m.id}">حدّد له موعدًا</button><button class="btn" data-a="send">أرسله نصًا</button><button class="btn" data-a="copy">اصنع نسخة منه</button><button class="btn mjdel" data-a="mdel">${sure === "m" ? "اضغط مرة ثانية للحذف" : "احذف المجلس"}</button></div><div id="mjD"></div>${L.length ? `<h4>قرأت هذا الموضوع في</h4><ul class="mjr">${L.map((r) => `<li><b>${esc(r.p || "بلا مكان")}</b><span>${both(r.g)}</span></li>`).join("")}</ul>` : ""}</section>`;
  }

  /* نموذج الموعد: بالتاريخ الهجري أو الميلادي، ولليالٍ متتابعة */
  function bform() {
    const f = form, h = f.h || hij(add(today(), 1)) || { y: 1448, m: 1, d: 1 }, op = (a, v) => a.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${n}</option>`).join(""), Y = (hij(today()) || h).y;
    return `<form id="mjF" class="mjb" novalidate><h3>${f.id ? "تعديل الموعد" : "موعد جديد"}</h3><label class="mjf"><span>المكان</span><input name="p" maxlength="80" list="mjP" autocomplete="off" value="${esc(f.p)}" placeholder="اسم الحسينية أو المسجد أو البيت" /></label>${pl()}
      <div class="who"><label><input type="radio" name="c" value="h"${f.g && !f.h ? "" : " checked"} /><span>بالهجري</span></label><label><input type="radio" name="c" value="g"${f.g && !f.h ? " checked" : ""} /><span>بالميلادي</span></label></div>
      <div class="mj4" id="mjH"><select name="l" aria-label="ليلة أو يوم">${op([[1, "ليلة"], [0, "يوم"]], f.h ? f.h.l : 1)}</select><select name="d" aria-label="اليوم الهجري">${op(Array.from({ length: 30 }, (_, i) => [i + 1, ar(i + 1)]), h.d)}</select><select name="m" aria-label="الشهر الهجري">${op(HM.map((n, i) => [i + 1, n]), h.m)}</select><select name="y" aria-label="السنة الهجرية">${op([...new Set([h.y, Y, Y + 1])].sort().map((y) => [y, ar(y)]), h.y)}</select></div>
      <label class="mjf" id="mjG"><span>التاريخ</span><input type="date" name="g" value="${f.g || iso(add(today(), 1))}" /></label>
      <div class="mj2"><label class="mjf"><span>الساعة</span><input type="time" name="t" value="${f.t || "20:00"}" /></label><label class="mjf"><span>المدة</span><select name="n">${op([...new Set([30, 45, 60, 90, 120, f.n || 45])].sort((a, b) => a - b).map((x) => [x, ar(x) + " دقيقة"]), f.n || 45)}</select></label></div>
      ${f.id ? "" : `<label class="mjf"><span>كم ليلة متتابعة؟</span><select name="x">${op(Array.from({ length: 30 }, (_, i) => [i + 1, i ? ar(i + 1) : "ليلة واحدة فقط"]), 1)}</select></label>`}
      <label class="mjf"><span>المجلس الذي ستقرؤه (اختياري)</span><select name="j"><option value="">أحدّده لاحقًا</option>${op(D.m.map((m) => [m.id, esc(m.t)]), f.m)}</select></label>
      <label class="mjf"><span>ملاحظة (اختياري)</span><input name="o" maxlength="200" value="${esc(f.o)}" placeholder="اسم صاحب المجلس أو رقمه" /></label><div id="mjC" role="status"></div><div class="acts"><button class="btn gold">${f.id ? "احفظ التعديل" : "أضف الموعد"}</button><button type="button" class="btn" data-a="bx">إلغاء</button></div></form>`;
  }
  function readF() {
    const f = $("#mjF"), v = (k) => (f.elements[k] ? f.elements[k].value : ""), H = f.elements.c.value === "h", b = { id: form.id || id(), p: v("p").trim(), t: v("t") || "20:00", n: +v("n"), m: v("j"), o: v("o").trim(), h: null, g: "" }, L = [];
    if (H) b.h = { y: +v("y"), m: +v("m"), d: +v("d"), l: +v("l") }; else b.g = v("g"); if (!H && !/^\d{4}-\d\d-\d\d$/.test(b.g)) return [];
    for (let i = 0; i < (+v("x") || 1); i++) { const c = { ...b, id: i ? id() : b.id }; if (i) { if (H) { const y = hij(add(at(gOf(b.h)), i)); c.h = { ...y, l: b.h.l }; } else c.g = iso(add(at(b.g), i)); } L.push(c); }
    return L;
  }
  function checkF() {
    const f = $("#mjF"); if (!f) return; const H = f.elements.c.value === "h"; $("#mjH").hidden = !H; $("#mjG").hidden = H; const L = readF(), O = D.b.filter((x) => x.id !== form.id); if (!L.length) return ($("#mjC").innerHTML = "");
    const W = L.flatMap((b) => clash(b, O).map((c) => `${L.length > 1 ? gT(at(day(b))) + ": " : ""}${cSay(c)}`)), r = bSay(get(L[0].m), L[0].p); if (r) W.push(r);
    $("#mjC").innerHTML = `<p class="mid0">${L.length > 1 ? `من ${gT(at(day(L[0])))} إلى ${gT(at(day(L[L.length - 1])))}` : both(day(L[0]))}، ${tT(L[0].t)}</p>` + W.map((w) => `<p class="mjw">${esc(w)}</p>`).join("");
  }
  function plan() {
    const t = iso(new Date()), C = coming(), O = D.b.filter((b) => !C.includes(b)).sort((a, b) => mins(b) - mins(a)), L = tab === "next" ? C : O, M = new Map();
    L.forEach((b) => { const d = at(day(b)), h = hij(d), k = b.h ? `${HM[b.h.m - 1]} ${ar(b.h.y)}` : h ? `${HM[h.m - 1]} ${ar(h.y)}` : `${GM[d.getMonth()]} ${ar(d.getFullYear())}`; M.has(k) ? M.get(k).push(b) : M.set(k, [b]); });
    const bad = C.filter((b) => clash(b, C).some((x) => x[1])).length;
    return tabs("majlis-jadwal") + (form ? bform() : `<p class="cen"><button class="btn gold big" data-a="book">موعد جديد</button></p>`) + (bad ? `<p class="mjw">عندك ${N(bad, ["موعد واحد متعارض", "موعدان متعارضان", "مواعيد متعارضة", "موعدًا متعارضًا"])}. تجد التفصيل تحت كل موعد.</p>` : "") + (O.length || tab === "old" ? `<div class="op"><button class="btn" data-a="tab" data-i="next" aria-pressed="${tab === "next"}">القادمة ${ar(C.length)}</button><button class="btn" data-a="tab" data-i="old" aria-pressed="${tab === "old"}">السابقة ${ar(O.length)}</button></div>` : "") + ([...M].map(([k, l]) => `<h3 class="rh">${k}</h3><div class="mjl">${l.map((b) => card(b, D.b)).join("")}</div>`).join("") || (form ? "" : `<p class="mid">${tab === "next" ? "لا توجد مواعيد قادمة. أضف مواعيد محرم وصفر ورمضان هنا، فننبّهك إذا تعارض اثنان." : "لا توجد مواعيد سابقة."}</p>`));
  }
  function log() {
    const L = [...D.r].sort((a, b) => (a.g < b.g ? 1 : -1)), P = new Map(); L.forEach((r) => { const k = nrm(r.p) || "-"; P.has(k) ? P.get(k).push(r) : P.set(k, [r]); });
    return tabs("majlis-sijil") + (L.length ? `<p class="mid">سجلّ مجالسك بحسب المكان، والأحدث أولًا.</p><input id="mjQ" type="search" placeholder="اسم مكان أو موضوع" aria-label="ابحث في السجل" autocomplete="off" />` + [...P.values()].map((l) => `<section class="mjb mjg" data-q="${esc(nrm(l.map((r) => r.p + " " + r.t + " " + r.k).join(" ")))}"><h3>${esc(l[0].p || "بلا مكان")}</h3><ul class="mjr">${l.map((r) => `<li><b>${get(r.m) ? `<a href="#majlis-${r.m}">${esc(r.t)}</a>` : esc(r.t)}${r.k ? `، ${esc(r.k)}` : ""}</b><span>${both(r.g)}</span><button class="btn" data-a="rdel" data-i="${r.id}">${sure === r.id ? "اضغط مرة ثانية للحذف" : "احذف"}</button></li>`).join("")}</ul></section>`).join("") : '<p class="mid">لم تسجّل مجلسًا بعد. بعد كل مجلس اضغط «قرأته» واكتب المكان، فننبّهك إذا أردت أن تعيد الموضوع نفسه في المكان نفسه.</p>');
  }
  const cur = () => get(page.slice(7));
  function draw() {
    const m = cur(); if (m) last = m.id; R().innerHTML = page === "majlis" ? home() : page === "majlis-jadwal" ? plan() : page === "majlis-sijil" ? log() : m ? one(m) : '<p class="mid">هذا المجلس غير موجود في هذا الجهاز.</p>';
    $("#mjT").textContent = m ? m.t : "مجلسي"; $("#mjK").href = m || (page !== "majlis" && !page.startsWith("majlis-j") && !page.startsWith("majlis-s")) ? "#majlis" : "#"; $("#mjK").textContent = $("#mjK").getAttribute("href") === "#" ? "→ رجوع إلى الرئيسية" : "→ رجوع إلى مجالسي";
    grow(); if (form) checkF();
  }
  /* الخانة تكبر على قدر النص من غير أن تقصر الصفحة لحظةً، وإلا قفزت من تحت يد الكاتب */
  const FIT = (window.FIT = (L, on) => {
    const T = [...L].filter((t) => t.offsetParent), B = document.body, y = scrollY; if (!T.length) return; B.style.minHeight = B.offsetHeight + "px";
    T.forEach((t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; }); B.style.minHeight = "";
    const v = window.visualViewport, d = on && on.selectionEnd === on.value.length ? on.getBoundingClientRect().bottom + 14 - (v ? v.offsetTop + v.height : innerHeight) : 0;
    if (scrollY !== y || d > 0) scrollTo({ top: y + Math.max(0, d), behavior: "instant" });
  });
  const grow = (on) => FIT(on ? [on] : R().querySelectorAll("textarea[data-f]"), on);
  const keep = () => { const y = scrollY; draw(); scrollTo(0, y); };
  const ask = (E, lab, val, go, fn) => { E.innerHTML = `<form class="mjq"><input maxlength="80" aria-label="${lab}" placeholder="${lab}" value="${esc(val)}" /><button class="btn gold">${go}</button></form>`; const I = E.querySelector("input"); I.focus(); I.select(); E.firstChild.onsubmit = (e) => { e.preventDefault(); if (I.value.trim()) fn(I.value.trim()); }; };
  // «قرأته»: المكان والتاريخ، مع التنبيه على التكرار
  function doneF(E, m, b) {
    E.innerHTML = `<form class="mjb" novalidate><label class="mjf"><span>أين قرأته؟</span><input name="p" maxlength="80" list="mjP" autocomplete="off" value="${esc(b ? b.p : "")}" placeholder="اسم المكان" /></label>${pl()}<label class="mjf"><span>التاريخ</span><input type="date" name="g" value="${b && day(b) < iso(new Date()) ? day(b) : iso(new Date())}" /></label><p class="mjw" hidden></p><button class="btn gold">سجّله</button></form>`;
    const f = E.firstChild, P = f.elements.p, W = f.querySelector(".mjw"), ck = () => { W.textContent = bSay(m, P.value); W.hidden = !W.textContent; }; P.oninput = ck; ck(); P.focus();
    f.onsubmit = (e) => { e.preventDefault(); const g = f.elements.g.value; if (!P.value.trim()) return note("اكتب المكان.", 1); if (!/^\d{4}-\d\d-\d\d$/.test(g)) return note("اختر التاريخ.", 1); D.r.push({ id: id(), m: m.id, t: m.t, k: m.k, p: P.value.trim(), g }); if (save()) note("سُجّل المجلس."); keep(); };
  }

  /* النسخة الاحتياطية: ملف حيث يمكن، وإلا نص يُنسخ ويُلصق */
  const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
  const pack = async () => { const u = new TextEncoder().encode(JSON.stringify(D)); return CODE + (window.CompressionStream ? "z" + b64(await pipe(u, new CompressionStream("deflate"))) : "p" + b64(u)); };
  const unpack = async (t) => { const i = t.indexOf(CODE); if (i < 0) throw 0; const c = t.slice(i + CODE.length).replace(/[^\w+/=]/g, ""), u = Uint8Array.from(atob(c.slice(1)), (x) => x.charCodeAt(0)), o = JSON.parse(new TextDecoder().decode(c[0] === "z" ? await pipe(u, new DecompressionStream("deflate")) : u)); if (!o || !Array.isArray(o.m)) throw 0; return clean(o); };
  const APP = window.HikmaApp;
  async function out() {
    const t = `نسخة احتياطية من «مجلسي» في مكتبة سراج الألباب، ${ar(iso(new Date()))}. لاسترجاعها: مجلسي، ثم «استرجع نسخة».\n\n${await pack()}`, name = `majlisi-${iso(new Date())}.txt`;
    if (APP) { if (APP.file) return APP.file(name, t); if (t.length > 6e4) return note("نسختك كبيرة على رسالة واحدة. حدّث التطبيق لتُرسل ملفًا.", 1); return APP.text(t); }
    const F = new File([t], name, { type: "text/plain" });
    if (navigator.canShare && navigator.canShare({ files: [F] }) && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ files: [F] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(F); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); note("نزل ملف النسخة في جهازك. أرسله إلى نفسك بالواتساب.");
  }
  function inn() {
    const E = $("#mjI"); E.innerHTML = `<form class="mjb" novalidate>${APP && !APP.file ? "" : '<label class="file"><span>اختر ملف النسخة</span><input type="file" accept="text/plain,.txt" /></label>'}<label class="mjf"><span>أو الصق نص الرسالة كاملًا</span><textarea rows="3"></textarea></label><button class="btn gold">استرجع</button></form>`;
    const f = E.firstChild, go = async (t) => {
      let o; try { o = await unpack(t); } catch (e) { return note("هذه ليست نسخة صحيحة من «مجلسي»، أو نصها ناقص.", 1); }
      // الاسترجاع يضيف ولا يمحو: والمجلس الموجود في الجهتين تبقى نسخته الأحدث
      const was = JSON.stringify(D); let n = 0; o.m.forEach((m) => { const i = D.m.findIndex((x) => x.id === m.id); if (i < 0) { D.m.push(m); n++; } else if (m.u > D.m[i].u) { D.m[i] = m; n++; } }); for (const k of ["r", "b"]) o[k].forEach((x) => { if (!D[k].some((y) => y.id === x.id)) { D[k].push(x); n++; } });
      if (save()) { draw(); note(n ? `تم الاسترجاع: ${N(n, ["شيء واحد", "شيئان", "أشياء", "شيئًا"])} من النسخة.` : "كل ما في النسخة موجود عندك."); } else D = clean(JSON.parse(was));
    };
    f.onsubmit = (e) => { e.preventDefault(); go(f.querySelector("textarea").value); }; const I = f.querySelector("[type=file]"); if (I) I.onchange = async () => I.files[0] && go(await I.files[0].text());
  }
  const asText = (m) => `${m.t}${m.k ? `\nالموضوع: ${m.k}` : ""}\n\n` + full(m).map((s) => `【${s.n}】\n` + s.i.filter((i) => i.x.trim()).map((i) => (i.q ? `﴿ ${i.x} ﴾` : i.x) + (i.s ? `\n[${i.s}]` : "")).join("\n\n")).join("\n\n");
  async function send(m) { const t = asText(m); if (APP) return APP.text(t); if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } } navigator.clipboard.writeText(t).then(() => note("نُسخ المجلس كاملًا. الصقه في الواتساب."), () => note("تعذّر النسخ.", 1)); }

  // الحذف بضغطتين
  const twice = (k, fn) => { if (sure !== k) { sure = k; keep(); return; } sure = ""; fn(); };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#mj [data-a]"); if (!b) return; const a = b.dataset.a, m = cur(), j = +(b.closest("[data-j]") || { dataset: {} }).dataset.j, k = +b.dataset.k, s = m && m.s[j], i = b.dataset.i;
    if (!/del$/.test(a)) sure = ""; if (s) open = j;
    const mv = (L, x, y) => { if (L[y]) { [L[x], L[y]] = [L[y], L[x]]; touch(m); } };
    if (a === "new") { const n = make(""); if (save()) { open = 0; location.hash = "majlis-" + n.id; setTimeout(() => { const I = R().querySelector("[data-f=t]"); if (I) { I.focus(); I.select(); } }, 120); } }
    if (a === "auto") auto(m); if (a === "prep") prep(null, m ? m.id : ""); if (a === "quick") prep(null, "", true); if (a === "fill") prep(null, m.id, true); if (a === "swap") swap(m, j, k); if (a === "out") out(); if (a === "in") inn(); if (a === "send") send(m);
    if (a === "write") { s.i.push({ x: "", s: "", h: "", q: 0 }); touch(m); keep(); const T = R().querySelectorAll(`[data-j="${j}"] textarea`); if (T.length) T[T.length - 1].focus(); }
    if (a === "up") { mv(s.i, k, k - 1); keep(); } if (a === "down") { mv(s.i, k, k + 1); keep(); }
    if (a === "idel") { if (!s.i[k].x.trim()) { s.i.splice(k, 1); touch(m); keep(); } else twice(j + "-" + k, () => { s.i.splice(k, 1); touch(m); keep(); }); }
    if (a === "sup") { mv(m.s, j, j - 1); open = more = j - 1; keep(); } if (a === "sdown") { mv(m.s, j, j + 1); open = more = j + 1; keep(); }
    if (a === "sname") ask(b.closest(".mjs").querySelector(".mjx"), "اسم القسم", s.n, "غيّره", (v) => { s.n = v.slice(0, 40); touch(m); keep(); });
    if (a === "sdel") { const go = () => { m.s.splice(j, 1); open = more = -1; touch(m); keep(); }; s.i.length ? twice("s" + j, go) : go(); }
    if (a === "sadd") ask($("#mjSN"), "اسم القسم الجديد", "", "أضفه", (v) => { m.s.push({ n: v.slice(0, 40), i: [] }); open = m.s.length - 1; touch(m); keep(); });
    if (a === "copy") { const n = JSON.parse(JSON.stringify(m)); n.id = id(); n.t = (m.t + "، نسخة").slice(0, 80); D.m.unshift(n); if (touch(n)) { location.hash = "majlis-" + n.id; note("هذه نسخة جديدة، غيّر فيها ما تشاء."); } }
    if (a === "mdel" || a === "hdel") { const x = a === "mdel" ? m : get(i); if (x) twice(a === "mdel" ? "m" : i, () => { const was = JSON.stringify(D); D.m = D.m.filter((y) => y !== x); if (!save()) { D = clean(JSON.parse(was)); return keep(); } if (a === "mdel") location.hash = "majlis"; else keep(); setTimeout(() => undo(was, `حُذف مجلس «${esc(x.t)}».`), 60); }); }
    if (a === "done") { const x = get(b.dataset.m), B = D.b.find((y) => y.id === i); let E = $("#mjD"); if (!E) { E = b.closest(".mjc").querySelector(".mjd") || b.closest(".mjc").appendChild(Object.assign(document.createElement("div"), { className: "mjd" })); } if (x) doneF(E, x, B); }
    if (a === "book") { form = { p: "", o: "", m: b.dataset.m || "" }; tab = "next"; if (m) { form.n = m.d; location.hash = "majlis-jadwal"; } else { draw(); $("#mjF [name=p]").focus(); } }
    if (a === "bed") { const x = D.b.find((y) => y.id === i); if (x) { form = { ...x }; draw(); scrollTo(0, 0); } }
    if (a === "bx") { form = null; draw(); } if (a === "tab") { tab = i; draw(); }
    if (a === "bdel") twice(i, () => { D.b = D.b.filter((x) => x.id !== i); if (form && form.id === i) form = null; save(); keep(); }); if (a === "rdel") twice(i, () => { D.r = D.r.filter((x) => x.id !== i); save(); keep(); });
  });
  document.addEventListener("submit", (e) => { if (e.target.id !== "mjF") return; e.preventDefault(); const L = readF(); if (!L.length) return note("اختر التاريخ.", 1); if (!L[0].p) { e.target.elements.p.focus(); return note("اكتب المكان.", 1); } const old = D.b; D.b = D.b.filter((x) => x.id !== form.id).concat(L); if (!save()) { D.b = old; return; } form = null; tab = day(L[0]) < iso(new Date()) ? "old" : "next"; draw(); note(L.length > 1 ? `أُضيفت ${ar(L.length)} مواعيد.` : "حُفظ الموعد."); });
  document.addEventListener("change", (e) => { if (e.target.closest("#mjF")) checkF(); });
  document.addEventListener("toggle", (e) => { const d = e.target; if (d.matches && d.matches("#mj .mjs .mjmo")) more = d.open ? +d.closest("[data-j]").dataset.j : -1; if (d.matches && d.matches("#mj .mjs") && d.open) { open = +d.dataset.j; R().querySelectorAll(".mjs[open]").forEach((x) => { if (x !== d) x.open = false; }); grow(); } }, true);
  let st = 0; const late = (m) => { clearTimeout(st); st = setTimeout(() => touch(m), 250); };
  document.addEventListener("input", (e) => {
    const t = e.target; if (t.closest("#mjF")) return checkF(); if (t.id === "mjQ") { const q = nrm(t.value); R().querySelectorAll(".mjg").forEach((x) => (x.hidden = !x.dataset.q.includes(q))); return; }
    const f = t.dataset.f, m = cur(); if (!f || !m || !t.closest("#mj")) return;
    if (f === "x") { m.s[+t.closest("[data-j]").dataset.j].i[+t.dataset.k].x = t.value; grow(t); } if (f === "t") { m.t = t.value.trim() || "مجلس"; $("#mjT").textContent = m.t; } if (f === "k") m.k = t.value.trim();
    if (f === "d") { const n = +t.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, ""); if (n >= 5 && n <= 240) m.d = n; } late(m);
  });
  // الخروج أثناء الكتابة لا يضيّع آخر حرف
  const now = () => { if (st) { clearTimeout(st); st = 0; save(); } }; addEventListener("pagehide", now); addEventListener("visibilitychange", now); addEventListener("hashchange", now);
  document.addEventListener("focusout", (e) => { if (e.target.dataset && e.target.dataset.f === "x" && cur()) { now(); } });

  /* وضع المنبر: خط كبير، والشاشة لا تنطفئ، ومؤقّت، وانتقال بضغطة */
  const RD = Object.assign({ z: 34, w: 0 }, (() => { try { return JSON.parse(localStorage.getItem("hikma_minbar")); } catch (e) { return null; } })()); let M = null, at2 = 0, lock = null, tick = 0, T0 = null;
  const rdS = () => { try { localStorage.setItem("hikma_minbar", JSON.stringify(RD)); } catch (e) {} };
  // المؤقّت محفوظ بوقت بدايته، فلا يضيع إذا أُغلقت الصفحة وفُتحت
  const tS = () => { try { T0 ? sessionStorage.setItem("hikma_mbt", JSON.stringify(T0)) : sessionStorage.removeItem("hikma_mbt"); } catch (e) {} };
  async function awake(on) {
    if (APP && APP.awake) { APP.awake(!!on); return true; }
    if (!on) { if (lock) lock.release().catch(() => {}); lock = null; return true; }
    try { lock = await navigator.wakeLock.request("screen"); return true; } catch (e) { return false; }
  }
  const spent = () => (T0 ? T0.p + (T0.s ? Date.now() - T0.s : 0) : 0);
  function clock() { const E = $("#mbT"); if (!E || !M) return; const l = Math.ceil((M.d * 6e4 - spent()) / 1000), a = Math.abs(l), run = T0 && T0.s; E.textContent = (l < 0 ? "زاد " : "") + ar(Math.floor(a / 60)) + ":" + ar(String(a % 60).padStart(2, "0")); E.className = l < 0 ? "over" : l <= 300 ? "near" : ""; E.dataset.r = run ? 1 : 0; $("#mbG").textContent = run ? "أوقف" : T0 ? "أكمل" : "ابدأ الوقت"; }
  function pulpit() {
    const L = full(M), s = L[at2], B = $("#mb"); B.dataset.w = RD.w; B.style.setProperty("--mz", RD.z + "px");
    $("#mbN").textContent = s ? s.n : ""; $("#mbC").textContent = `${ar(at2 + 1)} من ${ar(L.length)}`; $("#mbP").disabled = at2 < 1; $("#mbX").disabled = at2 >= L.length - 1; $("#mbX").textContent = L[at2 + 1] ? "التالي: " + L[at2 + 1].n : "آخر قسم";
    $("#mbB").innerHTML = s ? s.i.filter((i) => i.x.trim()).map((i) => `<p${i.q ? ' class="mus"' : ""}>${esc(i.x)}</p>${i.s ? `<small>${esc(i.s)}</small>` : ""}`).join("") : ""; $("#mbB").scrollTop = 0; clock();
  }
  const step = (n) => { const x = at2 + n; if (x < 0 || x >= full(M).length) return; at2 = x; pulpit(); };
  function rise(m) {
    M = m; at2 = 0; document.title = m.t; const E = $("#mb");
    if (!full(m).length) { M = null; location.replace("#majlis-" + m.id); return; }
    try { T0 = JSON.parse(sessionStorage.getItem("hikma_mbt")); } catch (e) { T0 = null; } if (T0 && T0.m !== m.id) T0 = null;
    E.innerHTML = `<div class="mbt"><a class="btn" href="#majlis-${m.id}">إنهاء</a><b id="mbT" role="timer"></b><button class="btn" id="mbG"></button><span><button class="btn" data-z="1" aria-label="كبّر الخط">أ+</button><button class="btn" data-z="-1" aria-label="صغّر الخط">أ−</button><button class="btn" data-w aria-label="لون الشاشة">لون</button></span></div><div class="mbh"><h2 id="mbN"></h2><small id="mbC"></small></div><div id="mbB" tabindex="0"></div><div class="mbf"><button class="btn" id="mbP">السابق</button><button class="btn gold" id="mbX"></button></div>`;
    E.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.id === "mbP") step(-1); if (b.id === "mbX") step(1); if (b.id === "mbG") { T0 = T0 ? (T0.s ? { ...T0, p: spent(), s: 0 } : { ...T0, s: Date.now() }) : { m: M.id, p: 0, s: Date.now() }; tS(); clock(); } if (b.dataset.z) { RD.z = Math.min(72, Math.max(20, RD.z + b.dataset.z * 4)); rdS(); E.style.setProperty("--mz", RD.z + "px"); } if ("w" in b.dataset) { RD.w = RD.w ? 0 : 1; rdS(); E.dataset.w = RD.w; } };
    pulpit(); clearInterval(tick); tick = setInterval(clock, 500); window.HKBUSY = (window.HKBUSY || 0) + 1; $("#mbB").focus({ preventScroll: true });
    awake(1).then((ok) => { if (!ok && M) note(APP ? "قد تنطفئ الشاشة في هذه النسخة من التطبيق. حدّث التطبيق لتبقى مضاءة." : "متصفحك لا يسمح بإبقاء الشاشة مضاءة. أطِل وقت الشاشة من إعدادات الهاتف.", 1); });
  }
  function down() { if (!M) return; M = null; clearInterval(tick); window.HKBUSY--; awake(0); NT.hidden = true; $("#mb").innerHTML = ""; }
  addEventListener("visibilitychange", () => { if (!document.hidden && M) awake(1); });
  addEventListener("keydown", (e) => { if (!M || e.ctrlKey || e.altKey || e.metaKey) return; const k = e.key; if (k === "ArrowLeft") step(1); else if (k === "ArrowRight") step(-1); else if (k === "Escape") location.hash = "majlis-" + M.id; });

  // موعد اليوم يظهر في الواجهة
  const due = () => { const t = iso(new Date()), n = new Date(), w = n.getHours() * 60 + n.getMinutes(), b = coming().find((x) => { const [h, m] = x.t.split(":").map(Number); return day(x) === t && h * 60 + m + x.n > w; }); return b ? { h: get(b.m) ? "#majlis-" + b.m : "#majlis-jadwal", l: "مجلسك اليوم:", s: `${tT(b.t)}${b.p ? "، " + b.p : ""}` } : null; };
  window.MAJLIS = {
    has: (h) => /^majlis(?:-[a-z0-9]+)?$/.test(h), up: (h) => { const m = h.match(/^minbar-([a-z0-9]+)$/); return !!(m && get(m[1])); }, choose, due, naiBar,
    title: (h) => { const m = get(h.slice(7)); return m ? m.t : "مجلسي"; },
    open(h) { if (page !== h) { open = more = -1; sure = ""; if (h !== "majlis-jadwal") form = null; } page = h; draw(); }, rise: (h) => rise(get(h.slice(7))), leave(v) { if (v !== "minbar") down(); if (v !== "majlis") { page = ""; form = null; } },
    _: { gOf, day, clash, unpack, pack, get data() { return D; } },
  };
})();
