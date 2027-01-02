// جديد المكتبة، وفهرس المؤلفين، وزر «نزّل الكتاب كاملًا» في تطبيق الهاتف
(function () {
  const $ = (s) => document.querySelector(s), V = document.currentScript.src.split("?")[1] || "";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), ar = (s) => String(s).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const nB = (n) => n === 1 ? "كتاب واحد" : n === 2 ? "كتابان" : ar(n) + (n % 100 > 2 && n % 100 < 11 ? " كتب" : " كتابًا");
  const url = (b) => b.href || "#k-" + b.id;

  // اسم المؤلف واحد في كل كتبه، والترتيب على الاسم نفسه بلا «ال» ولا الألقاب
  const who = (b) => String(b.author || b.by || "").replace(/^(?:تأليف|إعداد|جمع) /, "").replace(/^(?:الشيخ )?علاء المطوري$/, "الشيخ علاء المطوري").replace(/^منسوب إلى ابن سيرين$/, "ابن سيرين (منسوب إليه)").replace(/^د\. /, "الدكتور ").trim();
  const key = (s) => s.replace(/[\u064B-\u0652]/g, "").replace(/^(?:(?:الشيخ|السيد|الإمام|العلامة|القاضي|الدكتور|الآخوند|المحقق|ملا) )+/, "").replace(/^ال/, "").replace(/[أإآ]/g, "ا");
  let L = null, let1 = "";
  function people(all) {
    const M = new Map();
    all.forEach((b) => { const n = who(b); if (!n || !b.parts[0][2] || b.href === "#tawrat" || /^ترجمة /.test(n)) return; if (!M.has(n)) M.set(n, []); M.get(n).push(b); });
    return [...M].map(([n, B]) => [n, B, key(n)]).sort((a, b) => a[2].localeCompare(b[2], "ar"));
  }
  function list(norm) {
    const q = norm($("#muQ").value.trim()), R = L.filter((x) => q ? norm(x[0]).includes(q) || x[1].some((b) => norm(b.title).includes(q)) : !let1 || x[2][0] === let1);
    $("#muH").innerHTML = [...new Set(L.map((x) => x[2][0]))].map((c) => `<button type="button" data-c="${c}" aria-pressed="${!q && c === let1}">${c === "ا" ? "أ" : c}</button>`).join("");
    $("#muL").innerHTML = R.map(([n, B]) => `<details${R.length === 1 ? " open" : ""}><summary><b>${esc(n)}</b><small>${nB(B.length)}</small></summary>${B.map((b) => `<a href="${url(b)}">${esc(b.title)}<small>${/^https:/.test(b.parts[0][2]) ? "تعريف فقط" : esc(FUNUN.label(b.cat))}</small></a>`).join("")}</details>`).join("") || '<p class="wait">لم نجد مؤلفًا بهذا الاسم.</p>';
  }

  // الجديد: مفاتيح SITE.fresh، وقبلها أحدث ما نشرته الإدارة من كتب الزوار
  function fresh(all, S) {
    const N = S.others.slice(0, 3).concat(S.fresh.map((k) => all.find((b) => b.href === "#hb-" + k)).filter(Boolean)).slice(0, 3);
    $("#fresh").hidden = !N.length;
    $("#fresh").innerHTML = "<b>جديد المكتبة</b>" + N.map((b) => `<a href="${url(b)}"><span>${esc(b.title)}</span><small>${esc(who(b))}${b.pd ? "، " + b.pd : ""}</small></a>`).join("");
  }

  // التنزيل: التطبيق يخزّن كل ملف يُطلب من المكتبة، فنطلب ملفات الكتاب كلها. الموجود لا ينزل مرة ثانية
  const app = !!window.HikmaApp && !(+HikmaApp.ver() < 2), KEY = "hikma_dl";
  const done = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const jobs = {}; let H = null, now = "";
  const paint = (el) => {
    const k = now, z = H && H[k], j = jobs[k]; el.hidden = !app || !z; if (el.hidden) return;
    const mb = Math.max(1, Math.round(z[1] / 1048576)), sz = mb === 1 ? "ميغابايت واحد" : mb === 2 ? "ميغابايتان" : ar(mb) + (mb < 11 ? " ميغابايت" : " ميغابايتًا");
    el.innerHTML = done()[k] ? "<p>✓ الكتاب كامل في هاتفك، ويُقرأ بلا إنترنت.</p>" : j && !j.er ? `<button type="button" class="btn" data-x>أوقف التنزيل</button><progress max="${z[0]}" value="${j.n}"></progress><p>${ar(Math.floor(j.n / z[0] * 100))}٪ من ${sz}</p>` : `<button type="button" class="btn gold">${j ? "أكمل التنزيل" : "نزّل الكتاب كاملًا"}</button><p>${j ? "انقطع الإنترنت. ما نزل محفوظ." : `للقراءة بلا إنترنت، الحجم ${sz}.`}</p>`;
    const b = el.querySelector("button"); if (b) b.onclick = () => { if (b.dataset.x !== undefined) { j.stop = 1; delete jobs[k]; paint(el); } else run(k, el); };
  };
  async function run(k, el) {
    const j = (jobs[k] = { n: 0 }), z = H[k], F = [z[2] + ".json"], show = () => { if (now === k) paint(el); };
    if (z[3]) z[3].forEach((n, s) => { for (let i = 0; i < n; i++) F.push(`${z[2]}/${s + 1}-${i}.json`); }); else for (let i = 0; i < z[0] - 1; i++) F.push(`${z[2]}/${i}.json`);
    window.HKBUSY = (window.HKBUSY || 0) + 1; show();
    const one = async (u) => { for (let t = 0; ; t++) try { const r = await fetch(u + "?" + V); if (!r.ok) throw 0; await r.arrayBuffer(); return; } catch (e) { if (t > 2 || j.stop) throw e; await new Promise((g) => setTimeout(g, 1500 * (t + 1))); } };
    try {
      let p = 0, at = 0;
      await Promise.all([1, 2, 3, 4].map(async () => { while (p < F.length && !j.stop && !j.er) { const u = F[p++]; try { await one(u); } catch (e) { j.er = 1; throw e; } j.n++; if (Date.now() - at > 300) { at = Date.now(); show(); } } }));
      if (!j.stop) { const D = done(); D[k] = 1; localStorage.setItem(KEY, JSON.stringify(D)); delete jobs[k]; }
    } catch (e) { j.er = 1; }
    window.HKBUSY--; show();
  }
  window.FIHRIS = {
    fresh,
    open(all, norm) { L = people(all); let1 = ""; $("#muQ").value = ""; list(norm); $("#muQ").oninput = () => list(norm); $("#muH").onclick = (e) => { const c = e.target.dataset.c; if (!c) return; $("#muQ").value = ""; let1 = c === let1 ? "" : c; list(norm); }; },
    async dl(k, el) { now = k; el.hidden = true; if (!app || !k) return; try { H = H || (await (await fetch("hajm.json?" + V)).json()); if (now === k) paint(el); } catch (e) {} }
  };
})();
