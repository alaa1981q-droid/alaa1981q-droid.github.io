// البحث بالموضوع: في أي كتاب ذُكر، وفي كم موضع، مع رابط كل موضع. الفهرس من .dev/hikma/mawdu.py و hadith.py
(function () {
  const H = HADITH, esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const nn = (n, a, b, c, d) => n === 1 ? a : n === 2 ? b : ar(n) + " " + (n % 100 > 2 && n % 100 < 11 ? c : d);
  const nM = (n) => nn(n, "موضع واحد", "موضعان", "مواضع", n % 100 > 10 ? "موضعًا" : "موضع");
  const DIR = "../bahth/", J = (p) => H.get("../" + p + ".json"), NJ = { k: "الخطبة", r: "الرسالة", h: "الحكمة" };
  // الكلمة وحدها ومع «ال» وحروف الجر والعطف المتصلة بها
  // الواو تُزال في الفهرس من الكلمة الأطول من أربعة أحرف فقط، فتُضاف هنا للقصيرة
  const forms = (w) => { const b = w.length > 4 && w.startsWith("ال") ? w.slice(2) : w.length > 5 && /^(بال|فال|كال)/.test(w) ? w.slice(3) : w; const o = b.length < 4 ? ["و" + b] : []; return b.length < 3 ? [...o, b, "ال" + b, "بال" + b, "لل" + b] : [...o, b, ...["ال", "بال", "فال", "كال", "لل", "فلل", "ب", "ل", "ف", "ك"].map((p) => p + b)]; };
  async function units(W, d) {
    const S = await Promise.all(W.map(async (w) => new Set((await Promise.all(forms(w).map((f) => H.post(f, d)))).flat())));
    return [...S[0]].filter((u) => S.every((s) => s.has(u))).sort((a, b) => a - b);
  }
  const cut = (U, L, end) => L.map(([k, s], i) => [k, U.filter((u) => u >= s && u < (i + 1 < L.length ? L[i + 1][1] : end)).map((u) => u - s)]);
  // نص الموضع ورابطه
  async function place(k, u) {
    if (k === "quran") { const Q = (await J("quran/q")).s; let s = 0; while (u >= Q[s].a.length) u -= Q[s++].a.length; return { t: Q[s].a[u], q: 1, src: `سورة ${Q[s].n}، الآية ${ar(u + 1)}`, href: `#q-${s + 1}-${u + 1}` }; }
    if (k.startsWith("nahj")) { const c = k[5], x = (await J("nahj/" + c))[u]; return { t: x[1].join(" "), src: `${NJ[c]} ${ar(u + 1)}: ${x[0]}`, href: `#n-${c}-${u + 1}` }; }
    const I = await J("quran/" + k), Q = (await J("quran/q")).s; let s = 1; while (u >= (I[s] || []).length) u -= (I[s++] || []).length;
    const e = I[s][u], P = (await J(`quran/${k}/${s}-${e[2]}`))[e[3]];
    return { t: P.join(" "), src: `سورة ${Q[s - 1].n}، ${e[1] > e[0] ? `الآيات ${ar(e[0])} إلى ${ar(e[1])}` : `الآية ${ar(e[0])}`}`, href: `#q-${s}-${e[0]}`, tf: k };
  }
  let run = 0;
  async function find(raw, A, books, norm) {
    const me = ++run, W = [...new Set(H.tok(raw))];
    if (!W.length) { A.innerHTML = '<p class="wait">اكتب موضوعًا، مثل: الصبر، أو: صلة الرحم. يظهر في أي كتاب ذُكر، وفي كم موضع، ومع كل موضع رابطه.</p>'; return; }
    A.innerHTML = '<p class="wait">جارٍ البحث في الكتب…</p>';
    try {
      const [m, M] = await Promise.all([J("bahth/m"), H.get("m.json")]);
      const K = W.filter((w) => !M.stop.includes(w));
      if (me !== run) return;
      if (!K.length) { A.innerHTML = '<p class="wait">هذه الكلمة ترد في كل الكتب. اكتب موضوعًا أوضح، مثل: التوكل على الله.</p>'; return; }
      const [U, V] = await Promise.all([units(K, DIR), units(K, "")]); if (me !== run) return;
      const C = Object.fromEntries([...cut(U, m.src, m.n), ...cut(V, H.B.map((b) => [b[0], M.base[b[0]]]).sort((a, b) => a[1] - b[1]), M.n)]);
      const nj = ["k", "r", "h"].flatMap((c) => C["nahj-" + c].map((u) => ["nahj-" + c, u])), hd = new Set(H.B.map((b) => b[0])), one = (k) => C[k].map((u) => [k, u]);
      const R = [["القرآن الكريم", "", one("quran")], ["نهج البلاغة", "جمع الشريف الرضي", nj], ...QURAN.T.map((t) => [t[1], "تفسير، " + t[2], one(t[0])]), ...H.B.map((b) => [b[1], "حديث، " + b[2], one(b[0])])].filter((r) => r[2].length);
      const mz = (r) => { const t = QURAN.T.find((x) => x[0] === r[2][0][0]); return t ? t[4] : H.mz(r[2][0][0]); };
      const G = [["القرآن ونهج البلاغة", R.filter((r) => !r[1] || r[0] === "نهج البلاغة")], ...[["تفسير", "تفاسير "], ["حديث", "كتب الحديث، "]].flatMap(([c, h]) => H.MZ.map(([v, n]) => [h + n, R.filter((r) => r[1].startsWith(c) && mz(r) === v)]))];
      const nw = K.map((w) => w.replace(/^ال(?=..)/, "")), own = books.filter((b) => { const t = norm([b.title, b.cat, b.desc, ...b.parts.map((p) => p[0])].join(" ")); return nw.every((w) => t.includes(w)); });
      const q = esc(raw.trim()), S = new Set(K.flatMap(forms));
      A.innerHTML = (R.length ? `<h3>«${q}» في ${nn(R.length, "كتاب واحد", "كتابين", "كتب", "كتابًا")}</h3><p class="mid0">${K.length > 1 ? "المواضع التي اجتمعت فيها الكلمات. " : ""}اضغط على الكتاب لتظهر مواضعه.</p><br>` : "")
        + (own.length ? `<h3>كتب عنوانها أو قسمها عن الموضوع</h3>${own.map((b) => `<a href="#k-${b.id}"><span>${esc(b.title)}</span><small>${esc(b.author || b.by)}، ${esc(b.cat)}</small></a>`).join("")}` : "")
        + G.map(([h, g]) => g.length ? `<h3>${h}</h3>${g.map((r) => `<details class="tp" data-i="${R.indexOf(r)}"><summary><b>${r[0]}</b><em>${nM(r[2].length)}</em>${r[1] ? `<small>${r[1]}</small>` : ""}</summary></details>`).join("")}` : "").join("")
        || '<p class="wait">لم نجد هذا الموضوع. جرّب كلمة أخرى قريبة منه.</p>';
      A.querySelectorAll(".tp").forEach((D) => {
        const L = R[D.dataset.i][2]; let at = 0;
        const more = async () => {
          const b = D.querySelector(".btn"); if (b) b.remove(); const w = document.createElement("p"); w.className = "wait"; w.textContent = "جارٍ التحميل…"; D.append(w);
          const X = L.slice(at, at + 10);
          try {
            const P = await Promise.all(X.map(([k, u]) => hd.has(k) ? H.unit(u + M.base[k], M) : place(k, u))); at += X.length;
            w.outerHTML = P.map((p) => `<a href="${p.href}"${p.tf ? ` data-tf="${p.tf}"` : ""}><span${p.q ? ' class="mus"' : ""}>${p.q ? esc(p.t) : H.show1(ar(p.t), S)}</span><small>${esc(hd.has(X[0][0]) ? p.src.slice(p.src.indexOf("، ") + 2) : p.src)}</small></a>`).join("") + (at < L.length ? '<button class="btn" type="button">اعرض المزيد</button>' : "");
            const n = D.querySelector(".btn"); if (n) n.onclick = more;
          } catch (e) { w.textContent = "تعذّر التحميل. أغلق الكتاب ثم افتحه من جديد."; }
        };
        D.ontoggle = () => { if (D.open && !at) { D.querySelectorAll(".wait").forEach((e) => e.remove()); more(); } };
      });
      A.onclick = (e) => { const a = e.target.closest("a[data-tf]"); if (a) QURAN.tafsir(a.dataset.tf); };
    } catch (e) { if (me === run) A.innerHTML = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت ثم أعد المحاولة.</p>'; }
  }
  window.MAWDU = { find, stop() { run++; } };
})();
