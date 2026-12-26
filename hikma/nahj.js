// نهج البلاغة. الملفات من .dev/hikma/nahj.py
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const B = { k: ["الخطب", "الخطبة"], r: ["الرسائل", "الرسالة"], h: ["الحكم", "الحكمة"], m: ["المقدمة", "المقدمة"] };
  const V = document.currentScript.src.split("?")[1] || "";
  const box = {}, get = (k) => box[k] || (box[k] = fetch(`nahj/${k}.json?${V}`).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[k]; throw e; }));
  // نسخة البحث: مرة واحدة لكل باب
  const flat = {}, F = async (k, norm) => flat[k] || (flat[k] = (await get(k)).map(([h, p]) => " " + norm(h + " " + p.join(" ")).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ") + " "));
  const ERR = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد فتح الصفحة.</p>';
  const short = (p) => { const t = p.join(" "); return t.length > 110 ? t.slice(0, t.lastIndexOf(" ", 110)).replace(/[.،]+$/, "") + "…" : t; };
  // الجملة بنصها الأصلي: موضع الكلمة نفسه في النص وفي نسخة البحث
  const bit = ([h, p], t, at) => { const W = (h + " " + p.join(" ")).split(/\s+/).filter((w) => /[\u0621-\u064A0-9]/.test(w)), n = t.slice(0, at + 1).trim().split(" ").filter(Boolean).length; return "…" + W.slice(Math.max(0, n - 6), n + 14).join(" ") + "…"; };
  const name = (k, i) => k === "m" ? "مقدمة الشريف الرضي" : `${B[k][1]} ${ar(i + 1)}`;
  let tab = "k", run = 0;

  async function list(norm) {
    const me = ++run, k = tab, q = norm($("#nq").value).trim().replace(/\s+/g, " "), L = $("#nL");
    document.querySelectorAll("#nT button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k));
    if (!box[k]) L.innerHTML = '<p class="wait">جارٍ التحميل…</p>';
    try {
      const D = await get(k), S = q ? await F(k, norm) : 0;
      if (me !== run) return;
      L.innerHTML = D.map(([h, p], i) => !q || S[i].includes(q) || q === String(i + 1) ? `<a href="#n-${k}-${i + 1}"><i>${ar(i + 1)}</i><b>${esc(h)}</b><small>${esc(short(p))}</small></a>` : "").join("") || '<p class="wait">لا توجد نتيجة في هذا الباب.</p>';
    } catch (e) { if (me === run) L.innerHTML = ERR; }
  }
  async function item(k, n) {
    const W = $("#nI"), here = location.hash; tab = k === "m" ? tab : k;
    W.innerHTML = '<p class="wait">جارٍ التحميل…</p>';
    try {
      const D = await get(k), x = D[n - 1];
      if (location.hash !== here) return;
      if (!x) { W.innerHTML = '<p class="wait">هذا الرقم غير موجود.</p>'; return; }
      const go = (i, t) => D[i - 1] ? `<a class="btn" href="#n-${k}-${i}">${t}</a>` : "<span></span>";
      W.innerHTML = `<h2>${name(k, n - 1)}</h2>${k === "m" ? "" : `<h3>${esc(x[0])}</h3>`}${x[1].map((p) => `<p>${esc(p)}</p>`).join("")}<div class="nx">${go(n - 1, "→ السابقة")}${go(n + 1, "التالية ←")}</div>`;
      document.title = name(k, n - 1) + " — نهج البلاغة — مكتبة سراج الألباب";
    } catch (e) { if (location.hash === here) W.innerHTML = ERR; }
  }
  window.NAHJ = {
    list, item,
    tab(k) { tab = k; },
    // البحث الكبير: أول النتائج مع الجملة التي وردت فيها الكلمات
    async find(q, norm) {
      const out = []; let n = 0;
      for (const k of "krh") {
        const D = await get(k), S = await F(k, norm);
        S.forEach((t, i) => { const at = t.indexOf(q); if (at < 0) return; n++; if (out.length < 20) out.push([`n-${k}-${i + 1}`, bit(D[i], t, at), name(k, i), D[i][0]]); });
      }
      return [out, n];
    },
  };
})();
