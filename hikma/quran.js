// القرآن والتفاسير. الملفات من .dev/hikma/quran.py، ونص القرآن من تنزيل حرفيًا بلا تغيير
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const T = [
    ["tabari", "جامع البيان", "الطبري", "ت 310 هـ", 0], ["qurtubi", "الجامع لأحكام القرآن", "القرطبي", "ت 671 هـ", 0],
    ["kathir", "تفسير القرآن العظيم", "ابن كثير", "ت 774 هـ", 0], ["jalalayn", "تفسير الجلالين", "المحلّي والسيوطي", "ت 864 و911 هـ", 0],
    ["qummi", "تفسير القمي", "علي بن إبراهيم القمي", "القرن 4 هـ", 1], ["tibyan", "التبيان", "الشيخ الطوسي", "ت 460 هـ", 1],
    ["majma", "مجمع البيان", "الشيخ الطبرسي", "ت 548 هـ", 1], ["safi", "الصافي", "الفيض الكاشاني", "ت 1091 هـ", 1]];
  // درجة التفسير بحسب حجمه، ليختار القارئ ما يناسبه
  const LV = [["مختصر", ["jalalayn", "qummi"]], ["متوسط", ["kathir", "safi"]], ["موسّع", ["tabari", "qurtubi", "tibyan", "majma"]]];
  // قسمان بطلب الشيخ (2026-12-27) ليعرف كل قارئ أين يذهب، وداخل كل قسم بحسب زمن المؤلف
  const G2 = [[1, "تفاسير المذهب الجعفري", "<i>المذهب </i>الجعفري"], [0, "تفاسير المذاهب الأخرى", "<i>المذاهب </i>الأخرى"]], TG = (g) => T.filter((t) => t[4] === g);
  const nm = (t) => ({ qummi: "القمي", jalalayn: "الجلالين", tibyan: "التبيان", majma: "مجمع البيان", safi: "الصافي" })[t[0]] || t[2];
  const para = (p) => `<p>${esc(p).replace(/\{\s*([^{}]*?)\s*\}/g, "<q>«$1»</q>")}</p>`;
  const V = document.currentScript.src.split("?")[1] || "";
  const box = {}, get = (p) => box[p] || (box[p] = fetch("quran/" + p + ".json?" + V).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[p]; throw e; }));
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("hikma_q_" + k)); localStorage.setItem("hikma_q_" + k, JSON.stringify(v)); } catch (e) {} };
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد فتح الصفحة.</p>';
  // العدد مع المعدود: [مفرد، مثنى، جمع القلة]
  const cn = (n, a, b, c) => n === 1 ? a + (a.endsWith("ة") ? " واحدة" : " واحد") : n === 2 ? b : ar(n) + " " + (n % 100 > 2 && n % 100 < 11 ? c : a);
  const nA = (n) => cn(n, "آية", "آيتان", "آيات");
  let S = 0, Q = null, at = 0, tf = mem("t") || "jalalayn";

  const rows = (R) => R.map((r) => `<a href="#q-${r[0]}-${r[1]}"><span class="mus">${r[4] || esc(r[2])}</span><small>سورة ${esc(r[3])}، الآية ${ar(r[1])}</small></a>`).join("");
  /* علامة القارئ: واحدة، يضعها بيده على الآية التي وصل إليها، وتبقى في جهازه حتى ينقلها. تُحفظ [السورة، الآية، الوقت] */
  const sign = () => { const w = mem("wq"); return Array.isArray(w) && w[0] > 0 && w[0] < 115 && w[1] > 0 ? w : null; };
  const ago = (t) => { const d = (x) => Math.floor((x - new Date(x).getTimezoneOffset() * 6e4) / 864e5), n = d(Date.now()) - d(t); return n < 1 ? "اليوم" : n === 1 ? "أمس" : n === 2 ? "قبل يومين" : "قبل " + cn(n, "يومًا", "يومين", "أيام"); };
  const signs = () => { const w = sign(); document.querySelectorAll("#sura .wq").forEach((e) => e.classList.remove("wq")); if (w && w[0] === S) { const e = $("#a" + w[1]); if (e) e.classList.add("wq"); } const b = $("#tfB [data-wq]"); if (b) { const on = w && w[0] === S && w[1] === at; b.textContent = on ? "✓ علامتك هنا" : "ضع علامتي هنا"; b.classList.toggle("gold", !!on); } };
  function signCard() {
    const w = sign(), C = $("#alama"); C.hidden = !w || !!list.t; if (C.hidden) return;
    const n = Q.slice(0, w[0] - 1).reduce((a, s) => a + s.a.length, 0) + w[1];
    C.href = "#q-" + w[0]; C.dataset.p = w[1] - 1; C.innerHTML = `<b>علامتي</b><span>سورة ${esc(Q[w[0] - 1].n)}، الآية ${ar(w[1])}</span><small>وضعتها ${ago(w[2])}. الآية ${ar(n)} من ${ar(6236)}</small>`;
  }
  // فهرس السور
  async function list(norm) {
    const L = $("#suras"), t = T.find((x) => x[0] === list.t);
    $("#qT").textContent = t ? t[1] : "القرآن الكريم"; $("#qS").textContent = t ? t[2] + "، " + t[3] + ". اختر السورة." : "ابحث أو اختر السورة، ثم اضغط على أي آية لقراءة تفسيرها.";
    $("#qB").hidden = list.t !== "tabari";
    const m = mem("last"), y = MUTAA.last("q"); $("#cont").hidden = !(m || y) || !!t;
    try {
      Q = (await get("q")).s;
      signCard();
      $("#nqL").hidden = !!t; $("#nqL div").innerHTML = SAWT.names(Q);
      if (y) { $("#cont").href = y.h; $("#cont").dataset.p = y.p; $("#cont").textContent = "أكمل القراءة: " + y.s; } else if (m) { $("#cont").href = `#q-${m[0]}-${m[1]}`; $("#cont").textContent = `تابع القراءة: سورة ${Q[m[0] - 1].n}، الآية ${ar(m[1])}`; }
      const w = norm($("#sq").value).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ").trim(), f = w.replace(/^سوره /, "");
      L.innerHTML = Q.map((s, i) => norm(s.n).includes(f) ? `<a href="#q-${i + 1}${t ? "-1" : ""}"><i>${ar(i + 1)}</i><b>${esc(s.n)}</b><small>${nA(s.a.length)}</small></a>` : "").join("") ;
      // الخانة نفسها تبحث في الآيات: كلمات من الآية، أو اسم السورة ورقم الآية
      const me = ++list.n, A = $("#qay"), m2 = f.match(/^(.+?)(?: ايه| الايه)? (\d+)$/), hit = [];
      if (m2) Q.forEach((s, i) => { if (norm(s.n) === m2[1] && +m2[2] > 0 && s.a[m2[2] - 1]) hit.push([i + 1, +m2[2], s.a[m2[2] - 1], s.n]); });
      if (hit.length) { if (me === list.n) A.innerHTML = rows(hit); return; }
      if (w.length < 2) { A.innerHTML = ""; return; }
      const X = stat($("#sq").value, await get("i"));
      if (me !== list.n) return;
      if (X.n) return report(X, 0);
      const [R, n] = w.length > 2 ? await QURAN.find(w, norm) : [[], 0];
      if (me !== list.n) return;
      A.innerHTML = n ? `<h3>${nA(n)} فيها هذه الحروف</h3>${rows(R.filter((r) => r[1]))}${n > 40 ? '<p class="mid">اكتب الكلمة كاملة ليظهر عددها ومواضعها كلها.</p>' : ""}` : f && !L.innerHTML ? '<p class="wait">لا توجد سورة أو آية بهذه الكلمات.</p>' : "";
    } catch (e) { L.innerHTML = ERR; }
  }

  list.n = list.k = 0;

  /* الإحصاء: يُعدّ كل ورود للكلمة وحدها أو مع حرف متصل قبلها (و، ف، ب، ك، ل)، على نص تنزيل الإملائي بترقيم المصحف.
     الهمزة إن كُتبت طُلبت بعينها، والألف المجردة تقبل كل الهمزات. */
  const BSM = "بسم الله الرحمن الرحيم";
  function stat(raw, I) {
    const T = raw.replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[^\u0621-\u064A ]/g, " ").trim().split(/\s+/);
    const cls = (t) => t.replace(/ا/g, "[اأإآ]").replace(/ه$/, "[هة]");
    const pre = T[0] === "الله" ? "(?:[وفأ]?[بكت]?الله|آلله|[وف]?لله)" : /^ال./.test(T[0]) ? `(?:[وف]?[بك]?${cls(T[0])}|[وف]?لل${cls(T[0].slice(2))})` : `[وف]?${T[0].length > 2 ? "[بكل]?" : ""}${cls(T[0])}`;
    const P = [new RegExp(`^${pre}$`), ...T.slice(1).map((t) => new RegExp(`^${cls(t)}$`))], k = P.length, me1 = new RegExp(`^${cls(T[0])}$`), has = new RegExp(cls(T[0]));
    const at = (W) => { const o = []; for (let i = 0; i + k <= W.length; i++) if (P.every((p, j) => p.test(W[i + j]))) o.push(i); return o; };
    const X = { q: T.join(" "), k, n: 0, alone: 0, ay: [], su: {}, forms: {}, more: {}, bsm: at(BSM.split(" ")).length * 112 };
    I.forEach((s, i) => s.forEach((t, j) => {
      const W = t.split(" "), o = at(W);
      if (k === 1) W.forEach((x, y) => { if (!o.includes(y) && has.test(x)) X.more[x] = (X.more[x] || 0) + 1; });
      if (!o.length) return;
      X.n += o.length; X.su[i] = (X.su[i] || 0) + o.length; X.ay.push([i, j, o, W.length]);
      o.forEach((y) => { const x = W.slice(y, y + k).join(" "); X.forms[x] = (X.forms[x] || 0) + 1; if (me1.test(W[y])) X.alone++; });
    }));
    return X;
  }
  const byN = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  const times = (n) => cn(n, "مرة", "مرتين", "مرات");
  // تلوين الكلمة في النص العثماني إذا تطابق عدد كلمات الرسمين، بلا تغيير في النص
  const mark = (t, [, , o, len], k) => { const W = t.split(" "); return W.length !== len ? "" : W.map((x, i) => o.some((y) => i >= y && i < y + k) ? `<mark>${esc(x)}</mark>` : esc(x)).join(" "); };
  function report(X, only) {
    const A = $("#qay"), su = Object.keys(X.su).map(Number), L = X.ay.filter((r) => !only || r[0] === only - 1), whole = X.q.startsWith("بسم الله") && X.bsm, F = byN(X.forms), M = byN(X.more);
    const row = (r) => [r[0] + 1, r[1] + 1, Q[r[0]].a[r[1]], Q[r[0]].n, mark(Q[r[0]].a[r[1]], r, X.k)];
    A.innerHTML = `<section class="st"><p>وردت «${esc(X.q)}»</p><b>${times(X.n + (whole ? X.bsm : 0))}</b><p>${whole ? `${times(X.n)} داخل الآيات، و${ar(X.bsm)} مرة في البسملة التي تُكتب أول السور ولا تُرقّم آية` : `في ${cn(X.ay.length, "آية", "آيتين", "آيات")}، و${cn(su.length, "سورة", "سورتين", "سور")}`}</p>
      ${F.length > 1 ? `<p class="fm">${F.slice(0, 14).map((x) => `<span>${esc(x[0])} <i>${ar(x[1])}</i></span>`).join("")}</p>` : ""}
      ${X.bsm && !whole ? `<p class="nt">هذا عدد الآيات المرقّمة. وترد أيضًا في البسملة أول ${ar(112)} سورة.</p>` : ""}</section>
      <h3>السور</h3><div class="ch">${su.map((i) => `<button data-su="${i + 1}" aria-pressed="${only === i + 1}">${esc(Q[i].n)} <i>${ar(X.su[i])}</i></button>`).join("")}</div>
      <h3>${only ? `الآيات في سورة ${esc(Q[only - 1].n)}` : "الآيات"}</h3><div id="ayL">${rows(L.slice(0, 40).map(row))}</div>${L.length > 40 ? '<button class="btn gold" id="ayM"></button>' : ""}
      ${M.length ? `<h3>كلمات أخرى فيها هذه الحروف</h3><div class="ch">${M.slice(0, 24).map((x) => `<button data-w="${esc(x[0])}">${esc(x[0])} <i>${ar(x[1])}</i></button>`).join("")}</div>` : ""}`;
    let at = 40; const B = $("#ayM"), lab = () => { if (at >= L.length) B.remove(); else B.textContent = `اعرض المزيد (بقي ${ar(L.length - at)})`; };
    if (B) { lab(); B.onclick = () => { $("#ayL").insertAdjacentHTML("beforeend", rows(L.slice(at, at += 100).map(row))); lab(); }; }
    A.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.su) report(X, only === +b.dataset.su ? 0 : +b.dataset.su); if (b.dataset.w) { $("#sq").value = b.dataset.w; $("#sq").oninput(); scrollTo(0, 0); } };
  }


  /* التلاوة: تُبث من everyayah.com آية بعد آية، وتحتاج إلى الإنترنت */
  const RD = [["Abdul_Basit_Murattal_64kbps", "عبد الباسط عبد الصمد"], ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي"], ["Husary_64kbps", "محمود خليل الحصري"], ["Alafasy_64kbps", "مشاري العفاسي"]];
  // والشاشة مطفأة: التطبيق يبقيها بخدمة Tilawa.java، والمتصفح بـ mediaSession
  const AU = new Audio(), N3 = (n) => String(n).padStart(3, "0"), src = (s, a) => `https://everyayah.com/data/${RD[rd][0]}/${N3(s)}${N3(a)}.mp3`;
  let rd = RD[mem("rd")] ? mem("rd") : 0, P = null, nxt = null; // P = [السورة، الآية]، والآية 0 هي البسملة
  const PL = document.createElement("div"); PL.id = "pl"; PL.hidden = true; PL.setAttribute("role", "group"); PL.setAttribute("aria-label", "التلاوة"); document.body.append(PL);
  PL.innerHTML = `<button class="btn gold" data-p="t"></button><b></b><button class="btn" data-p="r" aria-pressed="false">كرّر</button><select aria-label="القارئ">${RD.map((r, i) => `<option value="${i}">${r[1]}</option>`).join("")}</select><button class="btn" data-p="x" aria-label="أوقف التلاوة">✕</button>`;
  const rep = PL.querySelector("[data-p=r]"), sel = PL.querySelector("select"); sel.value = rd;
  const ico = () => { const on = !AU.paused; PL.querySelector("[data-p=t]").textContent = on ? "إيقاف" : "تشغيل"; document.querySelectorAll("[data-pl]").forEach((b) => (b.textContent = P && on ? "إيقاف التلاوة" : b.dataset.pl)); };
  // أزرار شاشة القفل والسماعة: 1 تشغيل، 0 إيقاف، -1 إغلاق
  window.TILAWA = (n) => { if (!P) return; if (n < 0) return quiet(); if (!n) return AU.pause(); if (AU.paused) AU.error ? say(...P) : AU.play().catch(fail); };
  const MS = navigator.mediaSession, bg = (n) => {
    const t = P ? `سورة ${Q[P[0] - 1].n}` : "", who = RD[rd][1];
    if (window.HikmaApp && HikmaApp.tilawa) HikmaApp.tilawa(n, t, who);
    else if (MS && window.MediaMetadata) { MS.metadata = P ? new MediaMetadata({ title: t, artist: who, album: "سراج الألباب" }) : null; MS.playbackState = n < 0 ? "none" : n ? "playing" : "paused"; }
  };
  if (MS) [["play", 1], ["pause", 0], ["stop", -1]].forEach(([k, n]) => { try { MS.setActionHandler(k, () => TILAWA(n)); } catch (e) { /* متصفح قديم */ } });
  function say(s, a) {
    SAWT.stop(); P = [s, a]; PL.hidden = false; document.body.classList.add("plon"); PL.querySelector("b").textContent = a ? `${Q[s - 1].n} ${ar(a)}` : "البسملة";
    document.querySelectorAll(".mus .pl").forEach((e) => e.classList.remove("pl"));
    AU.src = src(a ? s : 1, a || 1); AU.play().catch((e) => { if (e.name !== "AbortError") fail(); });
    if (a < Q[s - 1].a.length) { nxt = new Audio(); nxt.preload = "auto"; nxt.src = src(s, a + 1); }
    if (!a || S !== s) return;
    const el = $("#a" + a); el.classList.add("pl");
    if (at) { if (at !== a) { history.replaceState(null, "", `#q-${s}-${a}`); open(a); } return; }
    const r = el.getBoundingClientRect(); if (r.top < $("#bar").offsetHeight + 10 || r.bottom > innerHeight - 90) scrollBy({ top: r.top - $("#bar").offsetHeight - 40, behavior: "smooth" });
  }
  const quiet = () => { AU.pause(); P = null; PL.hidden = true; document.body.classList.remove("plon"); document.querySelectorAll(".mus .pl").forEach((e) => e.classList.remove("pl")); ico(); bg(-1); };
  const fail = () => { AU.pause(); bg(0); PL.querySelector("b").textContent = "التلاوة تحتاج إلى الإنترنت"; };
  AU.onplay = () => { ico(); bg(1); };
  AU.onpause = () => { ico(); if (P && !AU.ended) bg(0); }; // نهاية الآية ليست إيقافًا، فالآية التالية آتية
  AU.onerror = () => P && fail();
  AU.onended = () => { if (!P) return; const [s, a] = P; if (a && rep.getAttribute("aria-pressed") === "true") return say(s, a); if (a < Q[s - 1].a.length) say(s, a + 1); else quiet(); };
  const from = (s, a) => { if (P && !AU.paused) return AU.pause(); if (P && P[0] === s && P[1] === a) return say(s, a); say(s, a === 1 && s !== 1 && s !== 9 ? 0 : a); };
  PL.onclick = (e) => { const k = e.target.dataset.p; if (k === "x") quiet(); if (k === "r") rep.setAttribute("aria-pressed", rep.getAttribute("aria-pressed") !== "true"); if (k === "t") { if (!AU.paused) AU.pause(); else if (P) AU.error ? say(...P) : AU.play().catch(fail); } };
  sel.onchange = () => { rd = +sel.value; mem("rd", rd); if (P) say(...P); };
  $("#sura").addEventListener("click", (e) => { if (e.target.dataset.nq === undefined) return; if (P) quiet(); const x = SAWT.nq(S); SAWT.play(e.target.closest("p"), x[1], SAWT.NAME, x[2]); });
  $("#sura").addEventListener("click", (e) => { if (e.target.dataset.pl) P && P[0] === S && AU.paused && !AU.error ? AU.play().catch(fail) : from(S, 1); });
  $("#tfB").addEventListener("click", (e) => { if (e.target.dataset.pl) from(S, at); });
  $("#tfB").addEventListener("click", (e) => { if (e.target.dataset.wq === undefined) return; const w = sign(); mem("wq", w && w[0] === S && w[1] === at ? 0 : [S, at, Date.now()]); signs(); });

  // صفحة السورة
  async function sura(s, a) {
    const W = $("#sura");
    if (S !== s) {
      S = 0; quiet(); shut(); W.innerHTML = '<p class="wait">جارٍ التحميل…</p>';
      try { Q = (await get("q")).s; } catch (e) { W.innerHTML = ERR; return; }
      if (!location.hash.startsWith("#q-" + s)) return;
      S = s; const x = Q[s - 1], go = (n, t) => n > 0 && n < 115 ? `<a class="btn" href="#q-${n}">${t} ${esc(Q[n - 1].n)}</a>` : "<span></span>";
      W.innerHTML = `<h2>سورة ${esc(x.n)}</h2><p class="lis"><button class="btn" data-pl="استمع إلى السورة">استمع إلى السورة</button> ${SAWT.nq(s) ? '<button class="btn" data-nq>بصوت نامق مصطفى</button> ' : ""}<a class="btn" href="#ts-${tf}-${s}">تفسير السورة كاملة</a></p><p class="mid wqh">تريد أن تختم القرآن؟ <a class="lnk" href="#khatma">افتح صفحة الختمة</a>، تجد وردك جاهزًا كل يوم.</p>${s !== 1 && s !== 9 ? `<p class="bsm">${esc(Q[0].a[0])}</p>` : ""}<p class="mus">${x.a.map((t, i) => `<a id="a${i + 1}" href="#q-${s}-${i + 1}">${esc(t)} <span class="no">\u06DD${ar(i + 1)}</span></a>`).join(" ")}</p><div class="nx">${go(s - 1, "→")}${go(s + 1, "←")}</div>`;
      signs(); if (!a) scrollTo(0, 0);
    }
    if (a && a <= Q[s - 1].a.length) open(a); else shut();
  }
  function shut() { $("#tf").hidden = true; document.body.classList.remove("tfon"); at = 0; document.querySelectorAll(".mus .on").forEach((e) => e.classList.remove("on")); }
  async function open(a) {
    const far = !at; at = a; mem("last", [S, a]);
    document.querySelectorAll(".mus .on").forEach((e) => e.classList.remove("on"));
    const el = $("#a" + a); el.classList.add("on"); MUTAA.mark();
    $("#tf").hidden = false; document.body.classList.add("tfon");
    const r = el.getBoundingClientRect(), low = innerWidth < 900 ? innerHeight * 0.4 : innerHeight - 40;
    if (far || r.top < $("#bar").offsetHeight + 20 || r.bottom > low) scrollBy({ top: r.top - $("#bar").offsetHeight - 30, behavior: far ? "auto" : "smooth" });
    draw();
  }
  async function draw() {
    const s = S, a = at, k = tf, B = $("#tfB"), n = Q[s - 1].a.length;
    $("#tfT").textContent = `سورة ${Q[s - 1].n}، الآية ${ar(a)}`;
    $("#tfP").href = `#q-${s}-${Math.max(1, a - 1)}`; $("#tfN").href = `#q-${s}-${Math.min(n, a + 1)}`;
    $("#tfC").innerHTML = `<div class="lv"><span>الدرجة</span>${LV.map(([n, K], i) => `<button data-lv="${i}" aria-pressed="${K.includes(k)}">${n}</button>`).join("")}</div>` + G2.map(([g, , n]) => `<div class="tfs"><span>${n}</span>${TG(g).map((t) => `<button data-tf="${t[0]}" aria-pressed="${t[0] === k}">${nm(t)}</button>`).join("")}</div>`).join("");
    B.innerHTML = '<p class="wait">جارٍ التحميل…</p>'; B.scrollTop = 0;
    const t = T.find((x) => x[0] === k), top = `<div class="act"><button class="btn gold" data-pl="استمع">${P && !AU.paused ? "إيقاف التلاوة" : "استمع"}</button><button class="btn" data-wq>ضع علامتي هنا</button><button class="btn" data-tool="img">بطاقة مزخرفة</button><button class="btn" data-tool="sv">☆ احفظ</button><button class="btn" data-tool="mj">أضفه إلى مجلسي</button><button class="btn" data-mn aria-pressed="${MAANA.on}">معاني</button><a class="btn gold" href="#ts-${k}-${s}">تفسير السورة كاملة</a></div><b class="bn">${t[1]}<small>${t[2]}، ${t[3]}</small></b>`;
    try {
      const I = (await get(k))[s] || [], E = I.filter((e) => e[0] <= a && a <= e[1]);
      let h = "";
      for (const e of E) {
        const P = (await get(`${k}/${s}-${e[2]}`))[e[3]];
        if (e[1] > e[0]) h += `<p class="rg">تفسير الآيات ${ar(e[0])} إلى ${ar(e[1])}</p>`;
        h += P.map(para).join("");
      }
      if (s === S && a === at && k === tf) B.innerHTML = top + (h || "<p>لا يوجد في هذه النسخة تفسير مستقل لهذه الآية. جرّب الآية التي قبلها أو تفسيرًا آخر.</p>") + `<p class="mz"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(`تفسير الميزان الطباطبائي سورة ${Q[s - 1].n} الآية ${a}`)}">تفسير الميزان لهذه الآية: ابحث عنه في گوگل</a></p>`, MUTAA.star(), signs();
    } catch (e) { if (s === S && a === at && k === tf) B.innerHTML = ERR; }
  }
  $("#tfC").onclick = (e) => { const g = (x) => T.find((t) => t[0] === x)[4], k = e.target.dataset.tf || (e.target.dataset.lv && LV[e.target.dataset.lv][1].find((x) => g(x) === g(tf))); if (k) { tf = k; mem("t", k); draw(); } };
  $("#tfX").onclick = () => { history.replaceState(null, "", "#q-" + S); shut(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && at) $("#tfX").click(); });


  /* تفسير السورة كاملة: ‎#ts-safi-2-255‎. الآية ثم تفسيرها حتى آخر السورة، ويُحمَّل شيئًا فشيئًا مع القراءة */
  let F = null; const TS = $("#tS");
  const isFull = (h) => { const m = h.match(/^ts-(\w+)-(\d+)(?:-(\d+))?$/); return m && T.some((t) => t[0] === m[1]) && m[2] > 0 && m[2] < 115 ? m : null; };
  async function unit(f, i) { // تفسير واحد مع آياته، والآيات التي لا تفسير لها في هذه النسخة تظهر بنصها
    const e = f.I[i], A = Q[f.s - 1].a, V = (x, y) => `<p class="mus">${A.slice(x - 1, y).map((t, j) => `<a href="#q-${f.s}-${x + j}">${esc(t)} <span class="no">\u06DD${ar(x + j)}</span></a>`).join(" ")}</p>`;
    const p = i ? f.I[i - 1][1] : 0, x = Math.max(e[0], p + 1), P = (await get(`${f.k}/${f.s}-${e[2]}`))[e[3]];
    return `<section class="tsu" data-a="${e[0]}">${e[0] > p + 1 ? V(p + 1, e[0] - 1) : ""}${x <= e[1] ? V(x, e[1]) : ""}${P.map(para).join("")}${i === f.I.length - 1 && e[1] < A.length ? V(e[1] + 1, A.length) : ""}</section>`;
  }
  async function more(up) {
    const f = F; if (!f || f.busy || (up ? !f.lo : f.hi >= f.I.length)) return; f.busy = 1;
    try {
      let h = "", n = 0; const L = $("#tsL");
      while (n < 6 && h.length < 24000 && (up ? f.lo - n > 0 : f.hi + n < f.I.length)) { const u = await unit(f, up ? f.lo - n - 1 : f.hi + n); h = up ? u + h : h + u; n++; }
      if (f !== F) return;
      if (up) { const y = document.documentElement.scrollHeight; f.lo -= n; L.insertAdjacentHTML("afterbegin", h); $("#tsU").hidden = !f.lo; if (f.lo === 0 && $("#tsB")) $("#tsB").hidden = false; scrollTo(0, scrollY + document.documentElement.scrollHeight - y); }
      else { f.hi += n; L.insertAdjacentHTML("beforeend", h); }
      const end = f.hi >= f.I.length; $("#tsW").hidden = end; $("#tsN").hidden = !end;
    } catch (e) { if (f === F) $("#tsW").innerHTML = 'تعذّر التحميل. <button class="btn" data-again>حاول مرة أخرى</button>'; f.err = 1; }
    f.busy = 0; if (f === F && !f.err) near();
  }
  const near = () => { const w = $("#tsW"); if (F && !F.err && w && !w.hidden && w.getBoundingClientRect().top < innerHeight + 1200) more(); };
  const atFull = () => { const y = $("#bar").offsetHeight + 40; return [...TS.querySelectorAll(".tsu")].find((e) => e.getBoundingClientRect().bottom > y); };
  let fT = 0; addEventListener("scroll", () => { if (document.body.dataset.at !== "tfull" || !F) return; near(); clearTimeout(fT); fT = setTimeout(() => { const u = document.body.dataset.at === "tfull" && F && atFull(); if (!u) return; F.a = +u.dataset.a; history.replaceState(null, "", `#ts-${F.k}-${F.s}-${F.a}`); pickers(); }, 300); }, { passive: true });
  const pickers = () => { $("#tsK").innerHTML = G2.map(([g, , n]) => `<div class="tfs"><span>${n}</span>${TG(g).map((t) => `<a class="btn" href="#ts-${t[0]}-${F.s}-${F.a}"${t[0] === F.k ? ' aria-current="true"' : ""}>${nm(t)}</a>`).join("")}</div>`).join(""); };
  async function full(m) {
    const k = m[1], s = +m[2], h = location.hash, t = T.find((x) => x[0] === k), f = { k, s, a: +m[3] || 1 }; F = null; tf = k; mem("t", k);
    TS.innerHTML = '<p class="wait">جارٍ التحميل…</p>'; $("#tsK").innerHTML = "";
    try { Q = (await get("q")).s; f.I = (await get(k))[s] || []; } catch (e) { if (location.hash === h) TS.innerHTML = ERR; return; }
    if (location.hash !== h) return;
    f.lo = f.hi = Math.max(0, f.I.findIndex((e) => e[1] >= f.a)); if (f.a === 1) f.lo = f.hi = 0; F = f; pickers();
    const go = (n, w) => n > 0 && n < 115 ? `<a class="btn" href="#ts-${k}-${n}">${w} ${esc(Q[n - 1].n)}</a>` : "<span></span>";
    TS.innerHTML = `<h2>سورة ${esc(Q[s - 1].n)}</h2><h3>${esc(/^تفسير/.test(t[1]) ? t[1] : "تفسير " + t[1])}، ${esc(t[2])}</h3><p class="lis" id="tsU"${f.lo ? "" : " hidden"}><button class="btn" data-up>اعرض ما قبلها</button> <a class="btn" href="#ts-${k}-${s}">من أول السورة</a></p>${s !== 1 && s !== 9 ? `<p class="bsm" id="tsB"${f.lo ? " hidden" : ""}>${esc(Q[0].a[0])}</p>` : ""}<div id="tsL"></div><p id="tsW">جارٍ التحميل…</p><div class="nx" id="tsN" hidden>${go(s - 1, "→")}${go(s + 1, "←")}</div>`;
    more();
  }
  TS.addEventListener("click", (e) => { if ("up" in e.target.dataset) more(1); if ("again" in e.target.dataset) { F.err = 0; $("#tsW").textContent = "جارٍ التحميل…"; more(); } });

  $("#tafs").innerHTML = G2.map(([g, n]) => `<h3>${n}</h3><div class="tg">${TG(g).map((t) => `<a class="book" href="#t-${t[0]}">${jild(T.indexOf(t) + 1, t[1], t[2], ar(t[3]))}</a>`).join("")}</div>`).join("");

  window.QURAN = {
    list, sura, sign, full, isFull, fullAt: () => F && F.a, shut() { quiet(); shut(); }, T, stat,
    // تفسير أي آية: من كلماتها أو من سورتها ورقمها
    async look(raw, A, norm) {
      const me = ++list.k, w = norm(raw).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ").trim(), f = w.replace(/^تفسير /, "").replace(/^سوره /, "");
      if (f.length < 3) { A.innerHTML = ""; return; }
      try {
        const Q = (await get("q")).s, m = f.match(/^(.+?)(?: ايه| الايه)? (\d+)$/);
        const hit = m ? Q.flatMap((s, i) => norm(s.n) === m[1] && s.a[m[2] - 1] ? [[i + 1, +m[2], s.a[m[2] - 1], s.n]] : []) : [];
        const [R, n] = hit.length ? [hit, 1] : await QURAN.find(f, norm); if (me !== list.k) return;
        const L = R.map((r) => r[1] ? r : [r[0], 1, Q[r[0] - 1].a[0], Q[r[0] - 1].n]);
        A.innerHTML = L.length ? `<h3>اختر الآية لتقرأ تفسيرها</h3>${rows(L)}${n > 40 ? `<p class="mid">تظهر أول ${ar(40)} آية من ${ar(n)}. اكتب كلمات أكثر.</p>` : ""}` : '<p class="wait">لا توجد آية بهذه الكلمات.</p>';
      } catch (e) { if (me === list.k) A.innerHTML = ERR; }
    }, tafsir(k) { tf = k; mem("t", k); },
    pick(k) { list.t = T.some((t) => t[0] === k) ? k : ""; if (list.t) { tf = k; mem("t", k); } },
    // البحث في الآيات وأسماء السور
    async find(q, norm) {
      const [A, B] = await Promise.all([get("s"), get("q")]), out = [];
      const nm = q.replace(/^سوره /, "");
      B.s.forEach((s, i) => { if (norm(s.n) === nm) out.unshift([i + 1, 0, "سورة " + s.n]); });
      let n = 0;
      A.forEach((s, i) => s.forEach((t, j) => { if ((" " + t + " ").includes(q)) { n++; if (n <= 40) out.push([i + 1, j + 1, B.s[i].a[j], B.s[i].n]); } }));
      return [out, n];
    },
  };
})();
