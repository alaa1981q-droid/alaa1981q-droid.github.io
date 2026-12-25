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
  const GR = ["تفاسير أهل السنة", "تفاسير الشيعة"];
  const V = document.currentScript.src.split("?")[1] || "";
  const box = {}, get = (p) => box[p] || (box[p] = fetch("quran/" + p + ".json?" + V).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[p]; throw e; }));
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("hikma_q_" + k)); localStorage.setItem("hikma_q_" + k, JSON.stringify(v)); } catch (e) {} };
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد فتح الصفحة.</p>';
  const nA = (n) => ar(n) + (n > 2 && n < 11 ? " آيات" : " آية");
  let S = 0, Q = null, at = 0, tf = mem("t") || "jalalayn";

  const rows = (R) => R.map((r) => `<a href="#q-${r[0]}-${r[1]}"><span class="mus">${esc(r[2])}</span><small>سورة ${esc(r[3])}، الآية ${ar(r[1])}</small></a>`).join("");
  // فهرس السور
  async function list(norm) {
    const L = $("#suras"), t = T.find((x) => x[0] === list.t);
    $("#qT").textContent = t ? t[1] : "القرآن الكريم"; $("#qS").textContent = t ? t[2] + "، " + t[3] + ". اختر السورة." : "ابحث أو اختر السورة، ثم اضغط على أي آية لقراءة تفسيرها.";
    const m = mem("last"); $("#cont").hidden = !m || !!t;
    try {
      Q = (await get("q")).s;
      if (m) { $("#cont").href = `#q-${m[0]}-${m[1]}`; $("#cont").textContent = `تابع القراءة: سورة ${Q[m[0] - 1].n}، الآية ${ar(m[1])}`; }
      const w = norm($("#sq").value).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ").trim(), f = w.replace(/^سوره /, "");
      L.innerHTML = Q.map((s, i) => norm(s.n).includes(f) ? `<a href="#q-${i + 1}${t ? "-1" : ""}"><i>${ar(i + 1)}</i><b>${esc(s.n)}</b><small>${nA(s.a.length)}</small></a>` : "").join("") ;
      // الخانة نفسها تبحث في الآيات: كلمات من الآية، أو اسم السورة ورقم الآية
      const me = ++list.n, A = $("#qay"), m2 = f.match(/^(.+?)(?: ايه| الايه)? (\d+)$/), hit = [];
      if (m2) Q.forEach((s, i) => { if (norm(s.n) === m2[1] && +m2[2] > 0 && s.a[m2[2] - 1]) hit.push([i + 1, +m2[2], s.a[m2[2] - 1], s.n]); });
      let R = hit, n = hit.length;
      if (!n && w.length > 2) { [R, n] = await QURAN.find(w, norm); R = R.filter((r) => r[1]); }
      if (me !== list.n) return;
      A.innerHTML = n ? `<h3>${n === 1 ? "آية واحدة" : n === 2 ? "آيتان" : nA(n)}</h3>${rows(R)}${n > R.length ? `<p class="mid">تظهر أول ${ar(R.length)} آية. اكتب كلمات أكثر لتقليل النتائج.</p>` : ""}` : "";
      if (f && !n && !L.innerHTML) A.innerHTML = '<p class="wait">لا توجد سورة أو آية بهذه الكلمات.</p>';
    } catch (e) { L.innerHTML = ERR; }
  }

  list.n = 0;

  // صفحة السورة
  async function sura(s, a) {
    const W = $("#sura");
    if (S !== s) {
      S = 0; shut(); W.innerHTML = '<p class="wait">جارٍ التحميل…</p>';
      try { Q = (await get("q")).s; } catch (e) { W.innerHTML = ERR; return; }
      if (!location.hash.startsWith("#q-" + s)) return;
      S = s; const x = Q[s - 1], go = (n, t) => n > 0 && n < 115 ? `<a class="btn" href="#q-${n}">${t} ${esc(Q[n - 1].n)}</a>` : "<span></span>";
      W.innerHTML = `<h2>سورة ${esc(x.n)}</h2>${s !== 1 && s !== 9 ? `<p class="bsm">${esc(Q[0].a[0])}</p>` : ""}<p class="mus">${x.a.map((t, i) => `<a id="a${i + 1}" href="#q-${s}-${i + 1}">${esc(t)} <span class="no">\u06DD${ar(i + 1)}</span></a>`).join(" ")}</p><div class="nx">${go(s - 1, "→")}${go(s + 1, "←")}</div>`;
      if (!a) scrollTo(0, 0);
    }
    if (a && a <= Q[s - 1].a.length) open(a); else shut();
  }
  function shut() { $("#tf").hidden = true; document.body.classList.remove("tfon"); at = 0; document.querySelectorAll(".mus .on").forEach((e) => e.classList.remove("on")); }
  async function open(a) {
    const far = !at; at = a; mem("last", [S, a]);
    document.querySelectorAll(".mus .on").forEach((e) => e.classList.remove("on"));
    const el = $("#a" + a); el.classList.add("on");
    $("#tf").hidden = false; document.body.classList.add("tfon");
    const r = el.getBoundingClientRect(), low = innerWidth < 900 ? innerHeight * 0.4 : innerHeight - 40;
    if (far || r.top < 90 || r.bottom > low) scrollBy({ top: r.top - 100, behavior: far ? "auto" : "smooth" });
    draw();
  }
  async function draw() {
    const s = S, a = at, k = tf, B = $("#tfB"), n = Q[s - 1].a.length;
    $("#tfT").textContent = `سورة ${Q[s - 1].n}، الآية ${ar(a)}`;
    $("#tfP").href = `#q-${s}-${Math.max(1, a - 1)}`; $("#tfN").href = `#q-${s}-${Math.min(n, a + 1)}`;
    $("#tfC").innerHTML = GR.map((g, i) => `<div><span>${i ? "الشيعة" : "السنة"}</span>${T.filter((t) => t[4] === i).map((t) => `<button data-tf="${t[0]}" aria-pressed="${t[0] === k}">${[ "tibyan", "majma", "safi", "qummi", "jalalayn"].includes(t[0]) ? { qummi: "القمي", jalalayn: "الجلالين" }[t[0]] || t[1] : t[2]}</button>`).join("")}</div>`).join("");
    B.innerHTML = '<p class="wait">جارٍ التحميل…</p>'; B.scrollTop = 0;
    const t = T.find((x) => x[0] === k), top = `<b class="bn">${t[1]}<small>${t[2]}، ${t[3]}</small></b>`;
    try {
      const I = (await get(k))[s] || [], E = I.filter((e) => e[0] <= a && a <= e[1]);
      let h = "";
      for (const e of E) {
        const P = (await get(`${k}/${s}-${e[2]}`))[e[3]];
        if (e[1] > e[0]) h += `<p class="rg">تفسير الآيات ${ar(e[0])} إلى ${ar(e[1])}</p>`;
        h += P.map((p) => `<p>${esc(p).replace(/\{\s*([^{}]*?)\s*\}/g, "<q>«$1»</q>")}</p>`).join("");
      }
      if (s === S && a === at && k === tf) B.innerHTML = top + (h || "<p>لا يوجد في هذه النسخة تفسير مستقل لهذه الآية. جرّب الآية التي قبلها أو تفسيرًا آخر.</p>");
    } catch (e) { if (s === S && a === at && k === tf) B.innerHTML = ERR; }
  }
  $("#tfC").onclick = (e) => { const k = e.target.dataset.tf; if (k) { tf = k; mem("t", k); draw(); } };
  $("#tfX").onclick = () => { history.replaceState(null, "", "#q-" + S); shut(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && at) $("#tfX").click(); });

  $("#tafs").innerHTML = GR.map((g, i) => `<h3>${g}</h3><div class="tg">${T.filter((t) => t[4] === i).map((t) => `<a class="vol v${i}" href="#t-${t[0]}"><b>${t[1]}</b><span>${t[2]}</span><small>${t[3]}</small></a>`).join("")}</div>`).join("");

  window.QURAN = {
    list, sura, shut, T,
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
