// معاني الكلمات من مختار الصحاح ولسان العرب. الملفات من .dev/hikma/maajim.py
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const V = document.currentScript.src.replace(/^[^?]*/, ""), box = {};
  const get = (p) => box[p] || (box[p] = fetch(p + V).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[p]; throw e; }));
  // 🛑 نفس nf و key و h32 في maajim.py
  const M = { "أ": "ء", "إ": "ء", "ؤ": "ء", "ئ": "ء", "ى": "ي", "ة": "ه" };
  const nf = (w) => w.replace(/\u0670/g, "ا").replace(/[\u064B-\u065F\u0640]/g, "").replace(/ٱ/g, "ا").replace(/آ/g, "ءا").replace(/[أإؤئىة]/g, (c) => M[c]).replace(/[^\u0621-\u064A]/g, "");
  const key = (r) => nf(r).replace(/[اوي]/g, "W");
  const h32 = (w) => { let x = 2166136261; for (let i = 0; i < w.length; i++) x = Math.imul(x ^ w.charCodeAt(i), 16777619) >>> 0; return x; };
  const at = async (d, k) => { const o = await get(`lisan/${d}/${h32(k) & 511}.json`); return Object.hasOwn(o, k) ? o[k] : null; };
  async function roots(w) {
    const f = nf(w), T = [f]; if (f.length < 2) return [];
    for (const p of ["وال", "فال", "بال", "كال", "ولل", "فلل", "ال", "لل", "و", "ف", "ب", "ك", "ل", "س"]) if (f.startsWith(p) && f.length - p.length > 2) T.push(f.slice(p.length));
    for (const t of T) { const r = await at("w", t); if (r) return r.split(" "); }
    return (await at("r", key(w))) ? [key(w)] : [];
  }

  const D = document.createElement("dialog"); D.id = "mna"; document.body.append(D);
  D.innerHTML = '<div class="mh"><h3>معنى الكلمة</h3><button class="btn" data-x aria-label="أغلق">✕</button></div><form><input type="search" aria-label="اكتب كلمة" placeholder="اكتب كلمة" enterkeyhint="search" autocomplete="off" /><button class="btn gold">ابحث</button></form><div id="mnR" tabindex="-1"></div>';
  const I = D.querySelector("input"), R = $("#mnR"); let me = 0;
  const same = (x, f) => { const y = nf(x); return y.length > 1 && (y === f || y === "ال" + f || "ال" + y === f || (f.length > 3 && y.length > 3 && (y.replace(/^(?:وال|ال|و|ف)/, "") === f.replace(/^(?:وال|ال|فال|بال|لل|و|ف|ب|ل)/, "")))); };
  const lit = (t, f) => t.split(/([^\u0621-\u065F\u0670]+)/).map((x) => same(x, f) ? `<mark>${esc(x)}</mark>` : esc(x)).join("");
  async function open(w) {
    w = w.replace(/[^\u0621-\u065F\u0670\u0671]/g, ""); if (!w) return;
    const n = ++me; I.value = w.replace(/[\u064B-\u0652]/g, ""); if (!D.open) D.showModal(); R.innerHTML = '<p class="wait">جارٍ البحث…</p>'; R.focus();
    try {
      const K = await roots(w), L = []; for (const k of K) { const a = await at("r", k); if (a) L.push([k, a]); } if (n !== me) return;
      if (!L.length) { R.innerHTML = '<p class="wait">لم نجد هذه الكلمة في المعجمين. جرّب أصلها، مثل: كتب بدل يكتبون.</p>'; return; }
      show(L, 0, w, n);
    } catch (e) { if (n === me) R.innerHTML = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت.</p>'; }
  }
  const nm = (a) => (a[0][0] || a[1][0])[0];
  function show(L, i, w, n) {
    const a = L[i][1], f = nf(w), li = a[1].flatMap(([r, q]) => q.map((t, j) => (j ? "" : `<b>${esc(r)}:</b> `) + lit(t, f))), few = li.slice(0, a[0].length ? 0 : 5), hit = li.map((t, j) => (t.includes("<mark>") ? j : -1)).filter((j) => j >= few.length).slice(0, 3);
    R.innerHTML = `<p class="mr">مادة <b>${esc(nm(a))}</b></p>${L.length > 1 ? `<div class="mc"><span>ليست هي؟</span>${L.map((x, j) => (j === i ? "" : `<button class="btn" data-i="${j}">${esc(nm(x[1]))}</button>`)).join("")}</div>` : ""}
      ${a[0].length ? `<h4>مختار الصحاح</h4>${a[0].map(([r, t]) => `<p>${a[0].length > 1 ? `<b>${esc(r)}:</b> ` : ""}${lit(t, f)}</p>`).join("")}` : ""}
      ${li.length ? `<h4>لسان العرب</h4><div id="mnL">${few.map((t) => `<p>${t}</p>`).join("")}${hit.map((j) => `<p>${li[j]}</p>`).join("")}</div>${li.length > few.length + hit.length ? '<button class="btn" data-all>الشرح كاملًا من لسان العرب</button>' : ""}` : ""}
      <p class="mz0">الجذر يختاره البرنامج، وقد يخطئ. النص من مختار الصحاح للرازي (ت ٦٦٦ هـ) ولسان العرب لابن منظور (ت ٧١١ هـ)، من مدوّنة OpenITI.</p>`;
    R.scrollTop = 0;
    R.onclick = (e) => { const b = e.target.closest("button"); if (!b || n !== me) return; if (b.dataset.i) show(L, +b.dataset.i, w, n); if ("all" in b.dataset) { $("#mnL").innerHTML = li.map((t) => `<p>${t}</p>`).join(""); b.remove(); } };
  }
  const blank = () => { me++; I.value = ""; if (!D.open) D.showModal(); R.innerHTML = '<p class="mr">اكتب كلمة ليظهر معناها من مختار الصحاح ولسان العرب.</p><p>وفي أي كتاب تقرؤه هنا: المس «معاني الكلمات» فوق الصفحة، ثم المس الكلمة التي تريدها.</p>'; I.focus(); };
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href="#qamus"]'); if (a) { e.preventDefault(); blank(); } }); if (location.hash === "#qamus") blank();
  D.querySelector("form").onsubmit = (e) => { e.preventDefault(); I.blur(); open(I.value.trim().split(/\s+/)[0]); };
  D.onclick = (e) => { if (e.target === D || e.target.closest("[data-x]")) D.close(); };
  addEventListener("hashchange", () => D.open && D.close());

  // وضع المعاني: لمسة على أي كلمة في صفحة القراءة تفتح معناها
  let on = false; const ZONE = "#sura .mus,#sura .bsm,#hT p,#nI p,#dI p,#wT p,#dX,#tfB p,#tS p";
  const set = (v) => { on = v; document.body.classList.toggle("mnon", on); document.querySelectorAll("[data-mn]").forEach((b) => b.setAttribute("aria-pressed", on)); };
  function word(e) {
    let n, o; if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { n = p.offsetNode; o = p.offset; } } else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r) { n = r.startContainer; o = r.startOffset; } }
    if (!n || n.nodeType !== 3) return null; const t = n.data, sp = /[\s\u00A0]/; let a = Math.min(o, t.length - 1), z = a; if (sp.test(t[a]) && a) a = z = a - 1;
    while (a > 0 && !sp.test(t[a - 1])) a--; while (z < t.length && !sp.test(t[z])) z++; return { w: t.slice(a, z), n, a };
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mn]"); if (b) { e.stopPropagation(); return set(!on); }
    if (!on || !e.target.closest(ZONE) || e.target.closest("button,.btn")) return;
    const x = word(e); if (!x || !/[\u0621-\u064A]/.test(x.w)) return; e.preventDefault(); e.stopPropagation();
    // كلمة المصحف بالرسم الإملائي إذا تطابق عدد كلمات الرسمين
    const q = e.target.closest("#sura .mus a,#tS .mus a"), m = q && q.hash.match(/^#q-(\d+)-(\d+)$/);
    if (m) try { const I2 = (await get("quran/i.json"))[m[1] - 1][m[2] - 1].split(" "), W = q.firstChild.data.trim().split(" "), i = q.firstChild === x.n ? x.n.data.slice(0, x.a).trim().split(" ").filter(Boolean).length : -1; if (i >= 0 && W.length === I2.length) return open(I2[i]); } catch (er) {}
    open(x.w);
  }, true);
  window.MAANA = { open, get on() { return on; }, off: () => set(false) };
})();
