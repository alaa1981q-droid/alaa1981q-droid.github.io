// «أعمال الأشهر المباركة»: رجب وشعبان ورمضان، لكل ليلة ويوم (#ashhur، #ashhur-m، #ashhur-m-21)
// مواضع الأعمال في ilm/ashhur.json (تبنيها .dev/hikma/ashhur.py)، والنصوص تُقرأ حرفيًا من ملفات الكتب نفسها
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const { ar } = WIRD, V = document.currentScript.src.split("?")[1] || "";
  const MN = { r: ["رجب", 7], s: ["شعبان", 8], m: ["رمضان", 9] }, KS = Object.keys(MN), RE = /^ashhur(?:-([rsm])(?:-(\d{1,2}))?)?$/;
  const box = {}, get = (p) => box[p] || (box[p] = fetch(p + ".json?" + V).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { delete box[p]; throw e; }));
  const today = () => { try { const h = TAQWIM.hij(new Date()), k = KS.find((x) => MN[x][1] === h.m); return k ? { k, d: Math.min(h.d, 30) } : null; } catch (e) { return null; } };
  const occ = (k, d) => TAQWIM.occ(MN[k][1], d);

  // عمل واحد: عنوانه، ثم نصه من الكتاب، ثم مصدره
  const item = (x, open) => `<details class="mqt" data-a='${esc(JSON.stringify(x))}'${open ? " open" : ""}><summary>${esc(x[0])}</summary><div><p class="wait">جارٍ التحميل…</p></div></details>`;
  async function fill(d) {
    if (d.ok) return; d.ok = 1; const [, k, n, a, b, note] = JSON.parse(d.dataset.a), B = d.querySelector("div");
    try {
      const base = (["bukhari", "muslim", "kafi"].includes(k) ? "hadith/" : "ilm/") + k, c = (await get(base))[n];
      const T = typeof b === "string" ? [b] : (await get(base + "/" + c[4]))[c[5]].slice(a, b + 1).filter((t) => typeof t === "string");
      B.innerHTML = T.map((t) => `<p>${esc(t)}</p>`).join("") + (note ? `<p class="mid">${esc(note)}</p>` : "") + `<a href="#h-${k}-${n}-${a}">المصدر: ${esc(HADITH.name(k))}</a>`;
    } catch (e) { d.ok = 0; B.innerHTML = "<p>تعذّر التحميل. تأكد من الإنترنت، ثم أغلق هذا العمل وافتحه.</p>"; }
  }
  const wire = () => document.querySelectorAll("#as .mqt").forEach((d) => { d.ontoggle = () => { if (d.open) fill(d); }; if (d.open) fill(d); });
  const NOTE = `<p class="mid asn">هذه أعمال مستحبّة، فخذ منها ما تيسّر لك. والنصوص كما وردت في كتبها، ومصدرها تحت كل نص.</p>`;

  let run = 0;
  async function open(h) {
    const my = ++run, [, k, d0] = h.match(RE), d = d0 ? Math.min(30, Math.max(1, +d0)) : 0, M = $("#as"), t = today();
    $("#asK").href = d ? "#ashhur-" + k : k ? "#ashhur" : "#"; $("#asK").textContent = d ? `→ أيام ${MN[k][0]}` : k ? "→ الأشهر الثلاثة" : "→ رجوع إلى الرئيسية";
    $("#asT").textContent = d ? `${ar(d)} ${MN[k][0]}` : k ? `أعمال شهر ${MN[k][0]}` : "أعمال الأشهر المباركة";
    if (!k) {
      M.innerHTML = `<p class="mid">رجب وشعبان ورمضان: صلاة كل ليلة، ودعاء كل يوم، وفضل صومه.</p>` +
        (t ? `<a class="asd" href="#ashhur-${t.k}-${t.d}"><small>اليوم</small><b>${ar(t.d)} ${MN[t.k][0]}</b><span>افتح أعمال اليوم والليلة</span></a>` : "") +
        `<div class="as3">${KS.map((x) => `<a href="#ashhur-${x}"><b>${MN[x][0]}</b><small>${{ r: "شهر الدعاء والاستغفار", s: "شهر النبي صلى الله عليه وآله", m: "شهر الصيام والقرآن" }[x]}</small></a>`).join("")}</div>` + NOTE; return;
    }
    M.innerHTML = '<p class="wait">جارٍ التحميل…</p>'; let A; try { A = (await get("ilm/ashhur"))[k]; } catch (e) { if (my === run) M.innerHTML = '<p class="wait">تعذّر التحميل. تأكد من الإنترنت.</p>'; return; }
    if (my !== run) return;
    if (!d) {
      M.innerHTML = `<h3 class="ash">اختر اليوم</h3><div class="asg">${A.d.map((x, i) => `<a href="#ashhur-${k}-${i + 1}"${occ(k, i + 1).length ? ' class="oc"' : ""}${t && t.k === k && t.d === i + 1 ? ' aria-current="date"' : ""}>${ar(i + 1)}</a>`).join("")}</div><p class="mid">الأيام الذهبية فيها مناسبة.</p>` +
        A.g.map((g) => `<h3 class="ash">${esc(g[0])}</h3>${g[1].map((x) => item(x)).join("")}`).join("") + (k === "m" ? `<a class="btn gold" href="#khatma">ختمة القرآن في رمضان: وردك كل يوم</a>` : "") + NOTE; wire(); return;
    }
    const [L, Y] = A.d[d - 1], O = occ(k, d), g = k === "m" && (d % 2 || d > 20), nx = d < 30 ? `${k}-${d + 1}` : { r: "s-1", s: "m-1" }[k], pv = d > 1 ? `${k}-${d - 1}` : { s: "r-30", m: "s-30" }[k];
    const nm = (x) => `${ar(x.split("-")[1])} ${MN[x[0]][0]}`;
    M.innerHTML = (O.length ? `<p class="aso">${O.map(esc).join("، ")}</p>` : "") + `<h3 class="ash">أعمال الليلة <small>الليلة التي قبل يوم ${ar(d)}</small></h3>${g ? '<p class="mid">يستحبّ الغسل في هذه الليلة.</p>' : ""}${L.map((x, i) => item(x, i < (k === "m" ? 2 : 1))).join("")}<h3 class="ash">أعمال اليوم</h3>${Y.map((x, i) => item(x, !i)).join("")}
      <a class="btn gold" href="#ashhur-${k}">أعمال تتكرر كل يوم من ${MN[k][0]}</a><nav class="asv">${pv ? `<a href="#ashhur-${pv}">→ ${nm(pv)}</a>` : "<i></i>"}${nx ? `<a href="#ashhur-${nx}">${nm(nx)} ←</a>` : ""}</nav>` + NOTE; wire();
  }
  // بطاقة الواجهة تكتب تاريخ اليوم في هذه الأشهر
  const t = today(), e = $("#asE"); if (t && e) e.textContent = `اليوم ${ar(t.d)} ${MN[t.k][0]}: صلاته ودعاؤه`;
  window.ASHHUR = { open, has: (h) => RE.test(h), title: (h) => { const [, k, d] = h.match(RE); return d ? `أعمال ${ar(d)} ${MN[k][0]}` : k ? "أعمال شهر " + MN[k][0] : "أعمال رجب وشعبان ورمضان"; } };
})();
