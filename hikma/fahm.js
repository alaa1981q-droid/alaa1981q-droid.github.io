// البحث الذكي: يفهم سؤال الناس كما يتكلمون، ويدلّ على آياته ورواياته. كله داخل المكتبة بلا خدمة ولا حساب.
// 🛑 لا يكتب جوابًا من عنده: يعرض نصوص الكتب بمصادرها فقط. المواضيع من .dev/hikma/fahm.txt و fahm.py
(function () {
  const H = HADITH, esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  // كلمات السؤال نفسها، ليست موضوعًا
  const FILL = new Set("شنو شنهو شنهي شني شلون شلونك شكو اكو ماكو ليش ليه لماذا ماذا كيف هل متي وين اين منو من الي في عن علي مع او ثم اذا لو ان هذا هذه هاي هذي هاذا الي اللي الذي التي كل شي شيء اريد ابي ابغي ممكن اكدر اسوي سوي سويت اعمل افعل يعني هسه الان انا اني انت هو هي هم ما لا لم لن قد كان صار يصير حكم يجوز حرام حلال كال قال الله ايه ايات اايات اايه حديث احاديث روايه روايات موضوع الاسلام الدين جدا كلش هوايه لي بي وانا مو بس كم".split(" "));
  const iq = (s) => s.replace(/[چ]/g, "ج").replace(/[گڭ]/g, "ك").replace(/پ/g, "ب").replace(/ڤ/g, "ف").replace(/ژ/g, "ز");
  const tok = (s) => H.tok(iq(s));
  // جذع تقريبي: بلا «ال» وحروف الجر المتصلة، ثم بلا ضمير
  const bare = (w) => { for (const p of ["وال", "بال", "فال", "كال", "عال", "هال", "لل", "ال"]) if (w.startsWith(p) && w.length - p.length > 1) return w.slice(p.length); return w; };
  const heads = (w) => { const b = bare(w), o = [b]; if (b === w && w.length > 3 && "بلفك".includes(w[0])) o.push(w.slice(1)); const z = o[0]; if (z.length > 3 && z.at(-1) === z.at(-2)) o.push(z.slice(0, -1)); return o; };
  const stem = (w) => { for (const x of ["هما", "كم", "هم", "نا", "ها", "ات", "ين", "ون", "ي", "ه", "ك"]) if (w.endsWith(x) && w.length - x.length > 2) return w.slice(0, -x.length); return w; };
  // خطأ حرف واحد، أو حرفان متبادلان
  const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a === b) return a === b; let i = 0; while (a[i] === b[i] && i < a.length) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; const x = a.length - i - j, y = b.length - i - j; return (x < 2 && y < 2) || (x === 2 && y === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); };
  const same = (q, t) => { if (q.w === t.w) return 1; if (q.h.includes(t.b)) return .97; if (t.b.length > 2 && q.h.some((h) => h.length > 2 && stem(h) === t.s)) return .85; return t.b.length > 3 && q.h.some((h) => h.length > 3 && h.length + t.b.length > 8 && h[0] === t.b[0] && near(h, t.b)) ? .6 : 0; };
  let D = null; const load = () => D || (D = H.get("../fahm.json").then((L) => L.map((x) => ({ x, G: x[1].map((g) => tok(g).map((w) => ({ w, b: bare(w), s: stem(bare(w)) }))).filter((g) => g.length) })), (e) => { D = null; throw e; }));
  async function ask(raw) {
    const W = [...new Set(tok(raw))].slice(0, 25).map((w) => ({ w, h: heads(w) })), R = [];
    if (!W.length) return [];
    const T = await load();
    T.forEach(({ x, G }) => {
      let best = 0; const used = new Set();
      G.forEach((g) => {
        let v = 0; const u = [];
        for (const t of g) { let m = 0, a = -1; W.forEach((q, i) => { const c = same(q, t); if (c > m && !u.includes(i)) { m = c; a = i; } }); if (!m) return; u.push(a); v += m * (FILL.has(t.w) ? .3 : 1 + Math.min(t.b.length, 7) / 20); }
        if (u.every((i) => FILL.has(W[i].w))) return;
        u.forEach((i) => !FILL.has(W[i].w) && used.add(i)); best = Math.max(best, v + (g.length > 1 ? .5 : 0));
      });
      if (best) R.push([best + used.size * .3, x]);
    });
    R.sort((a, b) => b[0] - a[0]);
    return R.filter((r) => r[0] >= R[0][0] * .4).slice(0, 5).map((r) => r[1]);
  }
  const words = (raw) => tok(raw).filter((w) => !FILL.has(w));
  let run = 0;
  const stop = () => { run++; const A = document.querySelector("#fhm"); A.hidden = true; A.innerHTML = ""; };
  // يعرض أول موضوع كاملًا، والباقي أزرارًا. pick: موضوع اختاره الزائر
  async function show(raw, pick) {
    const me = ++run, A = document.querySelector("#fhm"), L = await ask(raw); if (me !== run) return 0;
    if (!L.length) { A.hidden = true; A.innerHTML = ""; return 0; }
    const x = L.find((y) => y[0] === pick) || L[0], Q = (await H.get("../quran/q.json")).s; if (me !== run) return 0;
    const V = x[3].map(([s, a]) => `<a href="#q-${s}-${a}"><span class="mus">${esc(Q[s - 1].a[a - 1])}</span><small>سورة ${esc(Q[s - 1].n)}، الآية ${ar(a)}</small></a>`), N = x[4].map((r) => `<a href="${r[0]}"><span>${esc(r[1])}</span><small>${esc(r[2])}</small></a>`);
    const E = [N[0], N.length > 2 ? N[2] : N[1]].filter(Boolean), rest = V.slice(2).concat(N.filter((n) => !E.includes(n)));
    A.innerHTML = `<p class="fq">فهمنا أنك تسأل عن: <b>${esc(x[0])}</b></p>${x[5] ? '<p class="fs">نحن معك. إن راودتك فكرة إيذاء نفسك، فأخبر الآن شخصًا تثق به من أهلك، أو اذهب إلى أقرب طبيب أو مستشفى. أنت لست وحدك.</p>' : ""}${V.slice(0, 2).join("")}${E.join("")}${rest.length ? `<div id="fhR" hidden>${rest.join("")}</div><button class="btn" id="fhM">اعرض المزيد (${ar(rest.length)})</button> ` : ""}<button class="btn gold" id="fhA">كل مواضع «${esc(x[2])}» في الكتب</button>${L.length > 1 ? `<div class="ch"><span>أو تقصد:</span>${L.filter((y) => y !== x).map((y) => `<button data-p="${esc(y[0])}">${esc(y[0])}</button>`).join("")}</div>` : ""}<p class="mid">هذه نصوص من كتب المكتبة تتصل بسؤالك، وليست فتوى.</p>`;
    A.hidden = false;
    A.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.id === "fhM") { document.querySelector("#fhR").hidden = false; b.remove(); } else if (b.id === "fhA") FAHM.go(x[2]); else if (b.dataset.p) show(raw, b.dataset.p).then(() => A.scrollIntoView({ block: "center" })); };
    return 1;
  }
  window.FAHM = { ask, show, stop, words, go() {} };
})();
