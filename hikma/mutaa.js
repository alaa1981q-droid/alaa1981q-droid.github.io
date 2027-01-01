// ما يسلّي القارئ ويريحه: أدوات القراءة، والمحفوظات، ومشاركة النص كصورة، واستراحة القارئ
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const V = document.currentScript.src.replace(/^[^?]*/, "");
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("hikma_" + k)); localStorage.setItem("hikma_" + k, JSON.stringify(v)); } catch (e) { return null; } };
  const box = {}, get = (p) => box[p] || (box[p] = fetch(p + V).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[p]; throw e; }));
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const flash = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => { b.textContent = o; }, 1600); };

  /* النص المعروض الآن مع عنوانه: آية مختارة، أو رواية، أو نص من النهج */
  const T = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  function now() {
    const v = document.body.dataset.at;
    if (v === "sura") { const a = $("#sura .mus .on"), s = T($("#sura h2")); if (!s) return null; const n = a && T(a.querySelector(".no")).replace("\u06DD", ""); return a ? { h: location.hash, t: T(a).replace(/\s*\u06DD.*$/, ""), s: `${s}، الآية ${n}`, q: 1 } : { h: location.hash, t: "", s }; }
    if (v === "hread") { const p = $("#hT .on") || $("#hT p:not(.pg)"); if (!p) return null; return { h: location.hash, t: T(p), s: T($("#hT h3")) }; }
    if (v === "ditem") { const p = $("#dI .on") || $("#dI p:not(.wait)"); return p ? { h: location.hash, t: T(p), s: T($("#dI h3")) + "، " + T($("#dI h2")) } : null; }
    if (v === "wread") { const p = $("#wT .on") || $("#wT p:not(.wait)"); return p ? { h: location.hash, t: T(p), s: T($("#wT h3")) + "، " + T($("#wT h2")) } : null; }
    if (v === "nitem") { const P = [...document.querySelectorAll("#nI p")]; return P.length ? { h: location.hash, t: P.map(T).join(" "), s: "نهج البلاغة، " + T($("#nI h2")) } : null; }
    if (v === "tfull") { const s = T($("#tS h2")); return s ? { h: location.hash, t: "", s: `${T($("#tS h3"))}، ${s}، الآية ${ar(QURAN.fullAt())}` } : null; }
    if (v === "book") return { h: location.hash, t: "", s: T($("#book h2")) };
    return null;
  }

  /* أدوات القراءة: شريط واحد ينتقل إلى صفحة القراءة المفتوحة */
  const rd = Object.assign({ z: 1, bg: "w" }, mem("rd"));
  const paint = () => { document.documentElement.style.setProperty("--z", rd.z); document.body.dataset.bg = rd.bg; mem("rd", rd); };
  const B = document.createElement("div"); B.id = "tools";
  B.innerHTML = '<span class="rdo"><button class="btn" data-z="1" aria-label="كبّر الخط">أ+</button><button class="btn" data-z="-1" aria-label="صغّر الخط">أ−</button><button class="btn" data-bg>لون الصفحة</button><button class="btn" data-mn aria-pressed="false">معاني الكلمات</button></span><button class="btn" id="sv">احفظ</button><button class="btn" id="img">بطاقة مزخرفة</button><button class="btn" id="mjB">أضفه إلى مجلسي</button>';
  B.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.z) { rd.z = Math.min(1.6, Math.max(0.8, +(rd.z + b.dataset.z * 0.1).toFixed(1))); return paint(); }
    if ("bg" in b.dataset) { rd.bg = { w: "l", l: "d", d: "w" }[rd.bg]; return paint(); }
    const x = now(); if (!x) return;
    if (b.id === "sv") { keep(x); star(); } else if (b.id === "mjB") MAJLIS.choose(x); else card(x, b);
  };
  paint();
  $("#tfB").addEventListener("click", (e) => { const k = e.target.dataset.tool, x = k && now(); if (!x) return; if (k === "sv") { keep(x); star(); } else if (k === "mj") MAJLIS.choose(x); else card(x, e.target); });
  const star = () => { const on = (mem("fav") || []).some((x) => x.h === location.hash); [B.querySelector("#sv"), $("#tfB [data-tool=sv]")].forEach((b) => { if (b) { b.textContent = on ? "★ محفوظ" : "☆ احفظ"; b.classList.toggle("gold", on); } }); };
  const cut = (t) => (t.length > 220 ? t.slice(0, t.lastIndexOf(" ", 220)) + "…" : t);
  function keep(x) { const L = mem("fav") || []; mem("fav", L.some((y) => y.h === x.h) ? L.filter((y) => y.h !== x.h) : [{ h: x.h, s: x.s, t: cut(x.t), q: x.q }, ...L].slice(0, 300)); }
  function show(v) {
    if (v === "sura" || v === "hread" || v === "nitem" || v === "ditem" || v === "durs" || v === "tfull" || (v === "wread" && /\d/.test(location.hash)) || v === "book") {
      const M = document.querySelector(`main[data-v="${v}"]`), a = M.querySelector(".back"); if (B.previousElementSibling !== a) a.after(B);
      B.querySelector(".rdo").hidden = v === "book"; B.querySelector("#img").hidden = v === "book" || v === "durs" || v === "tfull"; B.querySelector("#sv").hidden = v === "durs"; B.querySelector("#mjB").hidden = B.querySelector("#img").hidden; star();
    }
    clearTimeout(mT); if (RV[v]) { const h = location.hash; if (go) setTimeout(() => seek(v), 60); else mT = setTimeout(() => location.hash === h && mark(), 2500); }
    if (v === "gate") { const w = QURAN.sign(), C = $("#goOn"); let x = places()[0]; const mine = w && Date.now() - w[2] < 35 * 864e5;
      // علامة القارئ أولى من آخر صفحة فُتحت، شهرًا كاملًا بعد وضعها
      C.querySelector("span").textContent = mine ? "علامتي:" : "أكمل:"; if (mine) get("quran/q.json").then((q) => { C.querySelector("b").textContent = `سورة ${q.s[w[0] - 1].n}، الآية ${ar(w[1])}`; }).catch(() => {}); if (mine) x = { h: "#q-" + w[0], p: w[1] - 1, s: "…" }; C.hidden = !x; if (x) { C.href = x.h; C.dataset.p = +x.p || 0; C.querySelector("b").textContent = x.s; }
      const du = WIRD.due(); if (du) { C.hidden = false; C.href = du.h; C.dataset.p = 0; C.querySelector("span").textContent = du.l; C.querySelector("b").textContent = du.s; }
      const mj = MAJLIS.due(); if (mj) { C.hidden = false; C.href = mj.h; C.dataset.p = 0; C.querySelector("span").textContent = mj.l; C.querySelector("b").textContent = mj.s; } }
    if (v === "mahfuz") saved();
    if (v === "raha") rest();
  }


  /* أكمل من حيث وقفت: موضع القارئ في كل كتاب على حدة، يُحفظ في هذا الجهاز أثناء القراءة */
  const RV = { sura: "#sura .mus a", hread: "#hT p:not(.pg)", nitem: "#nI p", ditem: "#dI p", wread: "#wT p", tfull: "#tS .tsu", durs: "#dX>*" };
  const key = (h) => { const m = h.match(/^#(?:h|d)-(\w+?)-\d/); return m ? m[1] : h.slice(1).split("-")[0]; };
  const HD2 = { tfull: () => `${T($("#tS h3"))}، ${T($("#tS h2"))}، الآية ${ar(QURAN.fullAt())}`, sura: () => T($("#sura h2")), hread: () => `${T($("#hT h3")).split("، ")[0]}، ${T($("#hT h2"))}`, nitem: () => "نهج البلاغة، " + T($("#nI h2")), ditem: () => `${T($("#dI h3"))}، ${T($("#dI h2"))}`, wread: () => `${T($("#wT h3"))}، ${T($("#wT h2"))}`, durs: () => `${T($("#nD h3")).split("، ")[0]}، ${T($("#nD h2"))}` };
  const places = () => (Array.isArray(mem("at")) ? mem("at") : []).filter((x) => x && /^#[\w-]+$/.test(x.h) && x.s);
  const topB = () => $("#bar").offsetHeight + 14;
  function mark() {
    const v = document.body.dataset.at, h = location.hash; if (!RV[v] || document.querySelector(`main[data-v="${v}"] .wait`)) return;
    const L = [...document.querySelectorAll(RV[v])]; if (!L.length) return;
    let p = Math.max(0, L.findIndex((e) => e.getBoundingClientRect().bottom > topB() + 6)), s = HD2[v](), g = h.split("-").slice(0, v === "sura" ? 2 : v === "hread" || v === "ditem" || v === "wread" ? 3 : 9).join("-");
    if (v === "tfull") p = 0; // الرابط نفسه يحمل رقم الآية
    if (v === "sura") { const o = L.findIndex((e) => e.classList.contains("on")); if (o >= 0) p = o; s += "، الآية " + ar(p + 1); }
    mem("at", [{ k: key(h), h: g, s, p }, ...places().filter((x) => x.k !== key(h))].slice(0, 30));
  }
  let mT = 0, go = null; addEventListener("scroll", () => { clearTimeout(mT); if (RV[document.body.dataset.at] && !go) mT = setTimeout(mark, 700); }, { passive: true });
  // الرابط الذي معه رقم الموضع يفتح الصفحة عند ذلك الموضع
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-p]"); go = a && a.hash !== location.hash ? { h: a.hash, p: +a.dataset.p } : null; }, true);
  function seek(v, n = 0) {
    if (!go) return; if (go.h !== location.hash || !RV[v] || n > 90) { go = null; return; }
    const M = document.querySelector(`main[data-v="${v}"]`), e = !M.querySelector(".wait") && document.querySelectorAll(RV[v])[go.p];
    if (!e || !n) return setTimeout(() => seek(v, n + 1), 90);
    if (go.p) scrollBy(0, e.getBoundingClientRect().top - topB()); go = null; mark();
  }
  const last = (k) => places().find((x) => x.k === k);
  const goOn = (x) => `<a class="btn gold" href="${esc(x.h)}" data-p="${+x.p || 0}">أكمل من حيث وقفت</a>`;

  /* المحفوظات في هذا الجهاز فقط */
  const line = (x, del) => `<div class="sv"><a href="${esc(x.h)}"${x.p === undefined ? "" : ` data-p="${+x.p || 0}"`}>${x.t ? `<span${x.q ? ' class="mus"' : ""}>${esc(x.t)}</span>` : ""}<small>${esc(x.s)}</small></a>${del ? `<button class="btn" data-h="${esc(x.h)}">أزِل</button>` : ""}</div>`;
  const ok = (L) => (Array.isArray(L) ? L : []).filter((x) => x && /^#[\w-]+$/.test(x.h));
  function saved() {
    const F = ok(mem("fav")), L = places().slice(0, 8);
    $("#mhL").innerHTML = (L.length ? "<h3>أكمل من حيث وقفت</h3>" + L.map((x) => line(x)).join("") : "") + "<h3>محفوظاتك</h3>" + (F.map((x) => line(x, 1)).join("") || '<p class="mid0">لا يوجد شيء بعد. افتح آية أو رواية أو كتابًا، ثم اضغط «☆ احفظ».</p>');
  }
  $("#mhL").onclick = (e) => { const h = e.target.dataset.h; if (h) { mem("fav", ok(mem("fav")).filter((x) => x.h !== h)); saved(); } };

  /* بطاقة مزخرفة 1080×1350 من النص ومصدره: ثلاثة أشكال، تُنسخ أو تُرسل أو تُحفظ. نص الآية كما هو في المصحف */
  const TH = [["كحلي", "#16295a", "#071022", "#d6ac55", "#fbf5e6", "#f0d694", "#b4c0da"], ["مخطوط", "#fbf4e0", "#efdfb6", "#9a6a1c", "#241a08", "#7a5513", "#8a7346"], ["أخضر", "#14594a", "#0a2d26", "#dfbb66", "#fdf8ea", "#f3dc9f", "#a9cfc2"]];
  async function draw(x, th) {
    const [, c1, c2, gold, ink, ttl, soft] = TH[th], f = x.q ? '"Amiri Quran"' : "Amiri", W = 1080, H = 1350, c = document.createElement("canvas"), g = c.getContext("2d"); c.width = W; c.height = H;
    try { await Promise.all([document.fonts.load(`40px ${f}`, x.t), document.fonts.load("700 40px Amiri", "ا")]); } catch (e) {}
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, c1); bg.addColorStop(1, c2); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = g.fillStyle = gold;
    const star = (X, Y, r, n = 8, k = 0.55, fill) => { g.beginPath(); if (n === 8) { for (let i = 0; i <= 96; i++) { const a = Math.PI * i / 48, q = r * (r < 20 ? 0.66 : 0.8 + 0.2 * Math.cos(8 * a)); g.lineTo(X + q * Math.sin(a), Y - q * Math.cos(a)); } g.closePath(); return fill ? g.fill() : g.stroke(); } for (let i = 0; i < 2 * n; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * k : r; g.lineTo(X + q * Math.cos(a), Y + q * Math.sin(a)); } g.closePath(); fill ? g.fill() : g.stroke(); };
    const rose = (X, Y, r) => { g.lineWidth = 3; star(X, Y, r); star(X, Y, r * 0.66, 8, 0.7); g.beginPath(); g.arc(X, Y, r * 0.2, 0, 7); g.fill(); };
    g.lineWidth = 5; g.strokeRect(38, 38, W - 76, H - 76); g.lineWidth = 2; g.strokeRect(92, 92, W - 184, H - 184);
    // إطار من ورود مدوّرة (بلا نجوم: الشيخ 2027-01-01) بين الخطين، وزوايا مزخرفة
    for (let k = 1; k < 20; k++) { const X = 65 + k * 47.5; if (k > 1 && k < 19) { star(X, 65, 15, 8, 0.6, k % 2); star(X, H - 65, 15, 8, 0.6, k % 2); } }
    for (let k = 1; k < 25; k++) { const Y = 65 + k * 48.8; if (k > 1 && k < 24) { star(65, Y, 15, 8, 0.6, k % 2); star(W - 65, Y, 15, 8, 0.6, k % 2); } }
    for (const [X, Y, sx, sy] of [[92, 92, 1, 1], [W - 92, 92, -1, 1], [92, H - 92, 1, -1], [W - 92, H - 92, -1, -1]]) {
      g.save(); g.translate(X, Y); g.scale(sx, sy); g.lineWidth = 3;
      for (const r of [150, 118]) { g.beginPath(); g.moveTo(0, r); g.quadraticCurveTo(r * 0.36, r * 0.98, r * 0.44, r * 0.72); g.quadraticCurveTo(r * 0.72, r * 0.72, r * 0.72, r * 0.44); g.quadraticCurveTo(r * 0.98, r * 0.36, r, 0); g.stroke(); }
      rose(44, 44, 26); g.restore();
    }
    rose(W / 2, 200, 48); g.lineWidth = 2; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + d * 66, 200); g.lineTo(W / 2 + d * 230, 200); g.stroke(); star(W / 2 + d * 246, 200, 11, 4, 0.4, 1); }
    g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
    const wrap = (t, w) => { const L = []; let l = ""; for (const k of t.split(" ")) { const n = l ? l + " " + k : k; if (g.measureText(n).width > w && l) { L.push(l); l = k; } else l = n; } L.push(l); return L; };
    let z = 78, L, lh; for (; z > 24; z -= 2) { g.font = `${z}px ${f}, serif`; L = wrap(x.t, W - 270); lh = z * (x.q ? 2.05 : 1.75); if (L.length * lh < 760) break; }
    g.fillStyle = ink; const y0 = 665 - (L.length - 1) * lh / 2; L.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh));
    g.fillStyle = ttl; g.font = "700 38px Amiri, serif"; const R = wrap(x.s, W - 420).slice(0, 2); R.forEach((l, i) => g.fillText(l, W / 2, 1140 + i * 48 - (R.length - 1) * 24));
    g.fillStyle = soft; g.font = "700 30px Amiri, serif"; g.fillText("مكتبة سراج الألباب", W / 2, 1222);
    return c;
  }
  const D = document.createElement("dialog"); D.id = "bt"; document.body.append(D);
  let X = null, C = null;
  async function card(x, btn) {
    if (!x.t) return flash(btn, "اختر آية أولًا");
    X = x; const long = x.t.length > 750;
    D.innerHTML = `<button class="btn" data-c="x" aria-label="أغلق">✕</button>${long ? '<p class="mid0">النص طويل فلا تسعه صورة. تستطيع نسخه مع مصدره.</p>' : `<div id="btC"></div><div class="op">${TH.map((t, i) => `<button class="btn" data-th="${i}">${t[0]}</button>`).join("")}</div>`}<div class="op">${long ? "" : '<button class="btn gold" data-c="s">أرسلها أو احفظها</button><button class="btn" data-c="p">انسخ الصورة</button>'}<button class="btn" data-c="t">انسخ النص</button></div>`;
    D.showModal(); if (!long) paintC(mem("th") || 0);
  }
  async function paintC(th) { mem("th", th); D.querySelectorAll("[data-th]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.th === th)); C = await draw(X, th); $("#btC").replaceChildren(C); }
  const blob = () => new Promise((r) => C.toBlob(r, "image/png"));
  D.onclick = async (e) => {
    if (e.target === D) return D.close();
    const b = e.target.closest("button"); if (!b) return; const k = b.dataset.c;
    if (b.dataset.th) return paintC(+b.dataset.th);
    if (k === "x") return D.close();
    if (k === "t") return navigator.clipboard.writeText(X.q ? `﴿ ${X.t} ﴾\n۞ ${X.s} ۞` : `❁ ${X.t} ❁\n[${X.s}]`).then(() => flash(b, "✓ نُسخ"), () => flash(b, "تعذّر النسخ"));
    if (k === "p") { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob() })]); flash(b, "✓ نُسخت، الصقها"); } catch (x) { flash(b, "احفظها بالزر الأول"); } return; }
    const F = new File([await blob()], "siraj-alalbab.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [F] })) { try { await navigator.share({ files: [F] }); return; } catch (x) { if (x.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(F); a.download = F.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); flash(b, "✓ نزلت الصورة");
  };
  addEventListener("hashchange", () => D.open && D.close());

  /* استراحة القارئ: من أي سورة هذه الآية، وحكمة من نهج البلاغة */
  const EASY = [1, 36, 55, 56, 67, ...Array.from({ length: 37 }, (_, i) => i + 78)];
  let G = null;
  async function start(hard) {
    const A = $("#qz"); A.innerHTML = '<p class="wait">لحظة…</p>';
    try {
      const Q = (await get("quran/q.json")).s; if (!start.seen) { start.seen = {}; Q.forEach((s) => s.a.forEach((t) => (start.seen[t] = (start.seen[t] || 0) + 1))); }
      const P = hard ? Q.map((_, i) => i + 1) : EASY; G = { hard, i: 0, ok: 0, L: [] };
      while (G.L.length < 5) { // آية لم تتكرر في القرآن، ولا تذكر اسم سورتها
        const s = any(P), S = Q[s - 1], a = Math.floor(Math.random() * S.a.length), t = S.a[a];
        if (start.seen[t] > 1 || t.length < (hard ? 60 : 24) || t.length > 330 || G.L.some((x) => x.s === s)) continue;
        const O = [s]; while (O.length < 4) { const o = any(P); if (!O.includes(o)) O.push(o); }
        G.L.push({ s, a: a + 1, t, O: O.sort(() => Math.random() - 0.5), N: O.map(() => 0) });
      }
      G.n = Q.map((s) => s.n); ask();
    } catch (e) { A.innerHTML = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت.</p>'; }
  }
  function ask() {
    const x = G.L[G.i], A = $("#qz");
    A.innerHTML = `<small>السؤال ${ar(G.i + 1)} من ٥</small><p class="mus">${esc(x.t)}</p><p class="qq">من أي سورة هذه الآية؟</p><div class="op">${x.O.map((o) => `<button class="btn" data-o="${o}">${esc(G.n[o - 1])}</button>`).join("")}</div><div id="qr2"></div>`;
  }
  $("#qz").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.lv) return start(+b.dataset.lv);
    if (b.dataset.nx) { G.i++; if (G.i < 5) return ask(); const n = G.ok; $("#qz").innerHTML = `<p class="big">${ar(n)} من ٥</p><p class="qq">${n === 5 ? "ما شاء الله، أجبت عنها كلها." : n > 2 ? "أحسنت. جولة أخرى وتصل إلى الخمسة." : "بداية طيبة. كل آية قرأتها هنا مكسب."}</p><div class="op"><button class="btn gold" data-lv="${G.hard}">جولة أخرى</button><button class="btn" data-lv="${G.hard ? 0 : 1}">${G.hard ? "مستوى سهل" : "مستوى صعب"}</button></div>`; return; }
    if (!b.dataset.o || $("#qr2").innerHTML) return;
    const x = G.L[G.i], r = +b.dataset.o === x.s; if (r) G.ok++;
    document.querySelectorAll("#qz [data-o]").forEach((c) => { c.disabled = true; if (+c.dataset.o === x.s) c.classList.add("yes"); else if (c === b) c.classList.add("no"); });
    $("#qr2").innerHTML = `<p>${r ? "إجابة صحيحة." : `هي من سورة ${esc(G.n[x.s - 1])}.`} <a href="#q-${x.s}-${x.a}">اقرأها مع تفسيرها</a></p><button class="btn gold" data-nx="1">${G.i < 4 ? "السؤال التالي" : "النتيجة"}</button>`;
  };
  let W = null;
  async function wise() {
    try { const L = (await get("nahj/h.json")).map(([h, p], i) => [i + 1, p.join(" ")]).filter((x) => x[1].length < 330); let x; do x = any(L); while (W && W[0] === x[0]); W = x; $("#ws p").textContent = x[1]; $("#ws small").textContent = `نهج البلاغة، الحكمة ${ar(x[0])}`; } catch (e) { $("#ws p").textContent = "تعذّر التحميل. تأكد من الإنترنت."; }
  }
  $("#ws").onclick = (e) => { const k = e.target.dataset.w, x = W && { h: `#n-h-${W[0]}`, t: W[1], s: `نهج البلاغة، الحكمة ${ar(W[0])}` }; if (k === "n") wise(); if (k === "i" && x) card(x, e.target); if (k === "s" && x) { if (!(mem("fav") || []).some((y) => y.h === x.h)) keep(x); flash(e.target, "★ حُفظت"); } };
  const rest = () => { if (!W) wise(); };
  window.MUTAA = { mark, last, goOn, show, card, star };
})();
