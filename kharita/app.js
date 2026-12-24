{
const $ = i => document.getElementById(i), A = window.BaytiApp, KEY = 'bayti-houses-1', VER = '1.2';
const PRE = [['50 م²', 5, 10], ['75 م²', 5, 15], ['100 م²', 5, 20], ['150 م²', 7.5, 20], ['200 م²', 10, 20], ['250 م²', 10, 25], ['300 م²', 12, 25], ['600 م²', 20, 30]];
const STEP = [['floors', 'الطوابق', 1, 3], ['beds', 'غرف النوم', 1, 8], ['baths', 'الحمامات', 1, 6]];
const CKS = [['recep', 'استقبال منفصل للخطار'], ['garage', 'كراج سيارة'], ['garden', 'حديقة'], ['ensuite', 'حمام داخل النوم الرئيسية'], ['balcony', 'بلكونة على الشارع']];
const DEF = { mode: 'area', w: 10, d: 20, area: 200, last: 'w', F: 10, B: 9, R: 20, L: 19, G: '', dir: 's', floors: 2, beds: 4, baths: 3, recep: true, garage: true, garden: true, ensuite: false, balcony: true };
const SMALL = { recep: false, garage: false, garden: false, ensuite: false, balcony: false, floors: 2, beds: 2, baths: 2 };
const SUN = { s: 'واجهتك جنوب: شمس الشتاء تدخل للغرف القدّامية وتدفّيها.', n: 'واجهتك شمال: الغرف القدّامية أبرد بالصيف.', e: 'واجهتك شرق: شمس الصبح على الغرف القدّامية، والعصر ظل.', g: 'واجهتك غرب: شمس العصر قوية على الغرف القدّامية، فتحتاج مظلة أو شبابيك أصغر.' };
let H = []; try { H = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch (e) { toast('الذاكرة ممتلية، ما انحفظ البيت.'); } };
let S = { ...DEF }, lot = null, editing = null, house = null, P = null, opts = [], fl = 0, tab = 'plan', hist = [], bw = false, sel = null, v3 = null, d3 = { mode: 'out', fl: 0, labels: true }, fmode = false, frame = false, view = null, tt = 0;
const toast = (s, keep) => { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(tt); if (!keep) tt = setTimeout(() => $('toast').hidden = true, 2800); };
const go = s => { for (const k of ['home', 'form', 'house']) $('s-' + k).hidden = k !== s; cur = s; if (s === 'home') home(); if (s === 'form') $('form').scrollTop = 0; }; let cur = 'home';
const num = s => { const v = parseFloat(String(s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,،٬](?=\d{3}(\D|$))/g, '').replace(/[٫،,]/g, '.')); return v > 0 ? v : NaN; };

// ---------- القطعة ----------
function readLot(s) {
  const lim = (w, d) => w < 4 ? 'العرض أقل من 4 متر، ما يصير بيه بيت.' : w > 25 ? 'أكبر عرض 25 متر.' : d < 9.7 ? 'العمق لازم 9.7 متر أو أكثر.' : d > 40 ? 'أكبر عمق 40 متر.' : '';
  if (s.mode === 'sides') { const v = { F: num(s.F), B: num(s.B), R: num(s.R), L: num(s.L), G: num(s.G) || 0 }; if (!(v.F && v.B && v.R && v.L)) return { err: 'اكتب الأضلاع الأربعة.' }; if (v.F > 30 || v.B > 45 || v.R > 45 || v.L > 45) return { err: 'القطعة أكبر من اللي نگدر نرسمه.' }; const q = lotFromSides(v); if (!q) return { err: v.G ? 'القُطر ما يركب ويا هالأضلاع. تأكد منه أو امسحه.' : 'هالأضلاع ما تسوي قطعة. تأكد من الأرقام.' }; const e = lim(q.w, q.d); return e ? { err: 'المكان المستطيل داخل القطعة ' + f2(q.w) + '×' + f2(q.d) + '. ' + e } : { ...q, sides: v }; }
  const w = num(s.w), d = num(s.d), a = num(s.area), byA = s.mode === 'area';
  if (byA && a) { const lo = Math.ceil(Math.max(4, a / 40) * 10) / 10, hi = Math.floor(Math.min(25, a / 9.7) * 10) / 10; if (lo > hi) return { err: 'المساحة لازم تكون بين 40 و970 متر.' }; if (w && d && lim(w, d)) return { err: `بمساحة ${f2(a)} متر، العرض يصير بين ${lo} و${hi} متر.` }; }
  if (!w || !d) return { err: byA && !a ? 'اكتب المساحة.' : byA ? 'اكتب العرض أو العمق، والثاني يطلع وحده.' : 'اكتب العرض والعمق.' }; const e = lim(w, d); return e ? { err: e } : { w, d, area: byA ? a : w * d };
}
// العرض × العمق = المساحة: اللي يكتبه المستخدم يبقى، والثاني ينحسب
function link(k) {
  if (S.mode !== 'area') return; if (k !== 'area') S.last = k; const o = S.last === 'w' ? 'd' : 'w', v = num(S.area) / num(S[S.last]);
  S[o] = v > 0 && v < 1e4 ? Math.floor(v * 100 + 0.01) / 100 : ''; $(o).value = S[o];
}
// طلب يناسب المساحة، ويبقى ينقص لحد ما يسع. ما يشتغل إذا المستخدم اختار بنفسه
function suit() {
  if (S.touched || !lot) return; const a = lot.area, { floors, beds, baths, recep, garage, garden, ensuite, balcony } = DEF;
  Object.assign(S, a <= 80 ? SMALL : a <= 130 ? { ...SMALL, recep: true } : { floors, beds, baths, recep, garage, garden, ensuite, balcony }, a > 130 && a <= 180 ? { beds: 3 } : {});
  for (const c of [{ garden: false }, { garage: false }, { recep: false }, { baths: 2 }, { beds: 2 }, { baths: 1 }, { beds: 1 }]) { if (fits(ask(S))) return; Object.assign(S, c); }
}
// بيوت محفوظة من النسخة القديمة
const oldForm = f => { const n = { ...DEF, ...f, touched: 1 }; if (f && f.aw !== undefined && f.mode === 'area') { n.w = f.aw; n.d = Math.floor(num(f.area) / num(f.aw) * 100 + 0.01) / 100; } else if (n.mode === 'rect') n.area = Math.round(num(n.w) * num(n.d) * 100) / 100; delete n.aw; return n; };
const ask = s => ({ w: lot.w, d: lot.d, floors: s.floors, beds: s.beds, baths: s.baths, recep: s.recep, garage: s.garage, garden: s.garden, ensuite: s.ensuite, balcony: s.balcony && s.floors > 1 });

// ---------- الرئيسية ----------
function home() {
  $('lh').hidden = !H.length;
  $('list').innerHTML = H.map((h, i) => { const p = planOf(h); return `<div class="hs"><button type="button" data-i="${i}"><span class="th">${p ? draw(p, 0, { mini: 1, poly: h.lot.poly }) : ''}</span><b>${esc(h.name)}</b><small>${Math.round(h.lot.area)} م²، ${h.req.floors === 1 ? 'طابق' : h.req.floors === 2 ? 'طابقين' : '3 طوابق'}</small></button><button type="button" class="del" data-d="${i}" aria-label="امسح ${esc(h.name)}"><svg class="i" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button></div>`; }).join('');
}
$('list').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { const i = +b.dataset.d; sheet(`<h2>تمسح «${esc(H[i].name)}»؟</h2><p>ما يرجع بعد المسح.</p><div class="row"><button class="go" id="yes">امسح</button><button id="no">لا، خلّيه</button></div>`); $('yes').onclick = () => { H.splice(i, 1); save(); shut(); home(); }; $('no').onclick = shut; } else openHouse(H[+b.dataset.i]); };
$('new').onclick = () => { S = { ...DEF }; editing = null; $('ft').textContent = 'بيت جديد'; step = 1; form(true); go('form'); };

// ---------- الطلب ----------
$('pre').innerHTML = PRE.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join('');
$('steps').innerHTML = STEP.map(([k, n]) => `<div class="st"><span>${n}</span><div><button type="button" data-k="${k}" data-v="1" aria-label="زيد ${n}">+</button><b id="v-${k}"></b><button type="button" data-k="${k}" data-v="-1" aria-label="نقّص ${n}">−</button></div></div>`).join('');
$('cks').innerHTML = CKS.map(([k, n]) => `<label class="ck">${n}<input type="checkbox" id="${k}"></label>`).join('');
let step = 1, et = 0;
const FIELDS = ['w', 'd', 'area', 'F', 'B', 'R', 'L', 'G'];
function form(fill, typing) {
  if (fill) for (const k of FIELDS) $(k).value = S[k];
  document.querySelectorAll('#mode button').forEach(b => b.classList.toggle('on', b.dataset.m === S.mode)); $('m-sides').hidden = S.mode !== 'sides'; $('m-dims').hidden = S.mode === 'sides'; $('pre').hidden = $('la').hidden = S.mode !== 'area'; $('dims').classList.toggle('three3', S.mode === 'area');
  for (const k of ['w', 'd']) $(k).classList.toggle('auto', S.mode === 'area' && S.last !== k);
  const q = readLot(S); lot = q.err ? null : q; suit();
  $('g1').hidden = step !== 1; $('g2').hidden = step !== 2; $('stp').textContent = step + ' من 2'; $('make').textContent = step === 1 ? 'التالي' : 'ارسم الخارطة';
  document.querySelectorAll('#pre button').forEach((b, i) => b.classList.toggle('on', parseInt(PRE[i][0]) === num(S.area))); document.querySelectorAll('#dir button').forEach(b => { b.classList.toggle('on', b.dataset.v === S.dir); b.setAttribute('aria-pressed', b.dataset.v === S.dir); }); for (const [k] of CKS) $(k).checked = S[k];
  document.querySelectorAll('#steps button').forEach(b => { const s = STEP.find(q => q[0] === b.dataset.k); b.disabled = b.dataset.v > 0 ? S[s[0]] >= s[3] : S[s[0]] <= s[2]; }); for (const [k] of STEP) $('v-' + k).textContent = S[k];
  clearTimeout(et); $('err').hidden = true; $('err').textContent = q.err || ''; $('warn').hidden = true; $('make').disabled = !!q.err; // وهو يكتب ننتظر لحظة قبل ما نطلع الخطأ
  if (q.err) et = setTimeout(() => { $('err').hidden = false; }, typing ? 700 : 0);
  $('lotpic').style.opacity = lot ? 1 : 0.25; $('lotnote').hidden = !lot; if (lot) { $('lotpic').innerHTML = lotPic(lot); $('lotnote').textContent = lot.poly ? `مساحة الأرض ${f1(lot.area)} م². البيت ينرسم مستطيل ${f2(lot.w)}×${f2(lot.d)} حتى الغرف تطلع عدلة، والزايد يصير حديقة.` : `${f2(lot.w)} × ${f2(lot.d)} = ${f2(lot.area)} م²`; $('sum').textContent = `الأرض ${f1(lot.area)} م²، ${f2(lot.w)} × ${f2(lot.d)}.` + (S.touched ? '' : ' رتّبنا الطلب على مساحتك، وغيّر اللي تريده.'); if (step === 2) check(); }
}
function lotPic(q) {
  const P = q.poly || [[0, 0], [q.w, 0], [q.w, q.d], [0, q.d]], xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), D = Math.max(...ys), y = v => D - v, fs = Math.max(x1 - x0 + 6, D + 3) * 0.055, S4 = q.sides ? [q.sides.F, q.sides.R, q.sides.B, q.sides.L] : [q.w, q.d, q.w, q.d];
  const t = S4.map((v, i) => { const a = P[i], b = P[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, k = i === 0 ? fs * 2.3 : i === 2 ? fs * 0.9 : fs * 1.5; return `<text x="${(a[0] + b[0]) / 2 + nx * k}" y="${y((a[1] + b[1]) / 2 + ny * k)}" font-size="${fs}" font-weight="700" fill="#c94f1d" text-anchor="middle" dominant-baseline="central">${f2(v)}</text>`; }).join('');
  return `<svg viewBox="${x0 - fs * 3} ${-fs * 1.8} ${x1 - x0 + fs * 6} ${D + fs * 5}"><path d="M${P.map(p => p[0] + ' ' + y(p[1])).join('L')}Z" fill="#d5ecc4" stroke="#14284a" stroke-width="${fs * 0.13}"/>${q.poly ? `<rect x="0" y="${y(q.d)}" width="${q.w}" height="${q.d}" fill="#fdf3dc" stroke="#1d56b3" stroke-width="${fs * 0.1}" stroke-dasharray="${fs * 0.5} ${fs * 0.35}"/>` : ''}<rect x="${x0}" y="${D + fs * 0.3}" width="${x1 - x0}" height="${fs * 1.2}" fill="#5b6472"/><text x="${(x0 + x1) / 2}" y="${D + fs * 0.92}" font-size="${fs * 0.85}" fill="#fff" text-anchor="middle" dominant-baseline="central">الشارع</text>${t}</svg>`;
}
let ck = 0;
function check(show) { clearTimeout(ck); ck = setTimeout(() => { if (!lot) return; const a = ask(S); if (fits(a)) return; const fx = rescue(a); $('why').textContent = `هالطلب ما يسع بقطعة ${f2(lot.w)}×${f2(lot.d)}. اختار حل:`; $('fix').innerHTML = fx.map((q, i) => `<button type="button" class="on" data-i="${i}">${q.label}</button>`).join(''); $('fix').onclick = e => { const b = e.target.closest('button'); if (b) { Object.assign(S, fx[b.dataset.i].ch); form(); toast('تمام، هسه اضغط «ارسم الخارطة».'); } }; $('warn').hidden = false; if (show) $('warn').scrollIntoView({ block: 'center' }); }, 60); }
$('mode').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m === 'area' && S.mode === 'rect' && num(S.w) && num(S.d)) S.area = Math.round(num(S.w) * num(S.d) * 100) / 100; S.mode = b.dataset.m; form(true); };
$('pre').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = PRE[b.dataset.i]; Object.assign(S, { w: p[1], d: p[2], area: p[1] * p[2], last: 'w' }); form(true); };
for (const k of FIELDS) $(k).oninput = () => { S[k] = $(k).value; if (k === 'w' || k === 'd' || k === 'area') link(k); form(false, true); };
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) { S.touched = 1; S[b.dataset.k] += +b.dataset.v; form(); } };
$('dir').onclick = e => { const b = e.target.closest('button'); if (b) { S.dir = b.dataset.v; form(); } }; for (const [k] of CKS) $(k).onchange = () => { S.touched = 1; S[k] = $(k).checked; form(); };
$('form').onsubmit = e => { e.preventDefault(); };
$('make').onclick = () => {
  if (!lot) return; if (step === 1) { if (document.activeElement) document.activeElement.blur(); step = 2; form(); $('form').scrollTop = 0; return; } const a = ask(S), L = best3(a, 6); if (!L.length) return check(true); const h = editing || { id: Date.now(), name: 'بيت ' + Math.round(lot.area) + ' متر', style: 'yellow', price: {} };
  if (!editing) { const n = h.name; let k = 2; while (H.some(q => q.name === h.name)) h.name = n + ' (' + k++ + ')'; H.unshift(h); }
  Object.assign(h, { form: { ...S, touched: 1 }, req: a, lot, V: L[0].V, mir: false, dir: S.dir }); save(); openHouse(h, L);
};

// ---------- البيت ----------
const planOf = h => { const p = makePlan(h.req, h.V); return p && h.mir ? flip(p) : p; };
function openHouse(h, L) { $('toast').hidden = true; house = h; if (!L) L = best3(h.req, 6); opts = L; hist = []; fl = 0; sel = null; view = null; d3 = { mode: 'out', fl: 0, labels: true }; fmode = frame = false; P = planOf(h); if (!P) { toast('ما گدرت أفتح هالبيت، ارسمه من جديد.'); return; } go('house'); setTab('plan'); if (!h.tip) { h.tip = 1; save(); } }
const base = V => { const { adj, set, names, fm, ...b } = V; return JSON.stringify(b); };
function setTab(t) { tab = t; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); for (const k of ['plan', 'd3', 'qty']) $('v-' + k).hidden = k !== t; render(); }
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.t); };
const kitT = p => p.V.small ? 'بيت صغير' : p.V.kit === 'front' ? 'المطبخ على الشارع' : 'المطبخ ورة';
function sub(p) { const h = p.floors[0].rooms.find(r => r.t === 'hall'), a = p.floors.length < 2 ? '' : p.V.g === 0 ? 'النوم فوگ، ' : p.V.g === 1 ? 'نوم جوّه، ' : p.V.g + ' نوم جوّه، '; return `${a}هول ${f1(net(h.w))}×${f1(net(h.h))}`; }
function render() {
  $('hn').textContent = house.name; if (tab === 'plan') plan(); else if (tab === 'd3') three(); else qty();
}
function plan() {
  $('opts').hidden = opts.length < 2; $('opts').innerHTML = opts.map((p, i) => `<button type="button" data-i="${i}" class="${base(p.V) === base(house.V) ? 'on' : ''}">${draw(p, 0, { mini: 1 })}<span><strong>تصميم ${i + 1}</strong><small>${kitT(p)}</small><small>${sub(p)}</small></span></button>`).join('');
  $('pt').innerHTML = (P.floors.length > 1 ? P.floors.map((_, i) => `<button type="button" data-f="${i}" class="${i === fl ? 'on' : ''}">${FLOORS[i]}</button>`).join('') : '') + `<button type="button" data-a="undo" ${hist.length ? '' : 'disabled'}>رجّع</button><button type="button" data-a="${frame ? 'x' : 'furn'}" ${frame ? 'hidden' : ''} class="${fmode ? 'on' : ''}">${fmode ? 'خلصت' : 'حرّك الأثاث'}</button>${frame ? '<button type="button" data-a="frame" class="on">الأعمدة ✕</button>' : ''}`;
  $('stage').innerHTML = draw(P, fl, { dir: house.dir, poly: house.lot.poly, sides: house.lot.sides, bw, edit: 1, sel, furn: fmode, frame }) + (fmode ? '<div id="hint">اسحب القطعة بإصبعك، واضغطها حتى تفتر</div>' : house.tip > 1 ? '' : '<div id="hint">اضغط على أي غرفة حتى تبدّلها أو تكبّرها</div>');
  $('stage').classList.toggle('fm', fmode); if (!view) fitView(1); else place();
}
$('opts').onclick = e => { const b = e.target.closest('button'); if (b) { change({ V: opts[b.dataset.i].V }); fl = Math.min(fl, P.floors.length - 1); plan(); } };
$('pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) { fl = +b.dataset.f; sel = null; plan(); } else if (b.dataset.a === 'undo') { Object.assign(house, hist.pop()); P = planOf(house); save(); plan(); } else if (b.dataset.a === 'furn') { fmode = !fmode; if (fmode) frame = false; $('toast').hidden = true; plan(); } else if (b.dataset.a === 'frame') { frame = false; plan(); } };
// حفظ مكان القطعة: يمين/عمق بالمتر، وربع لفّة
function moveFurn(g, dx, dy, t) { const o = (house.V.fm || {})[g] || [0, 0, 0], m = house.mir ? -1 : 1, b0 = gbox(furn(P, fl).filter(i => i.g === g)); let n = [o[0] + dx * m, o[1] + dy, (o[2] + t + 4) % 4];
  change({ V: { ...house.V, fm: { ...house.V.fm, [g]: n } } }); const b1 = gbox(furn(P, fl).filter(i => i.g === g)); // اللي زاد عن الغرفة ما ينحسب
  if (!t) { const ex = dx - (b1[0] - b0[0]), ey = dy - (b1[1] - b0[1]); house.V.fm[g] = [r2(n[0] - ex * m), r2(n[1] - ey), n[2]]; P = planOf(house); save(); }
  plan(); const bad = furnBad(P, fl, g); if (bad) toast(bad); }
$('fit').onclick = () => { fitView(!whole ? 0 : 1); };
// كل الخيارات بمكان واحد وبكلام واضح
$('menu').onclick = () => { sheet(`<h2>خيارات</h2>${[['req', 'غيّر القياسات والغرف'], ['ren', 'غيّر اسم البيت'], ['flip', 'اقلب الخارطة يمين ويسار'], ['frame', 'الأعمدة والجسور'], ['bw', bw ? 'رجّع الألوان' : 'خارطة أبيض وأسود'], ['prn', 'اطبع على ورق A4'], ['no', 'إلغاء']].map(([k, n]) => `<button class="full" data-o="${k}">${n}</button>`).join('')}`); };
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; const o = b.dataset.o; shut(); if (o === 'req') editReq(); else if (o === 'ren') rename(); else if (o === 'prn') printA4(); else if (o === 'flip') { change({ mir: !house.mir }); render(); toast('انقلبت الخارطة.'); } else if (o === 'frame') { frame = true; fmode = false; setTab('plan'); toast(`${structure(P).cols.length} عمود، والخطوط البنفسجية جسور. ترتيب أولي، والمهندس يثبّته.`); } else if (o === 'bw') { bw = !bw; setTab('plan'); } });
// يطبّق التغيير إذا يصير، ويحفظ القديم للرجوع
function change(c) { const old = { V: house.V, mir: house.mir }, t = { ...house, ...c }, p = planOf(t); if (!p) return false; hist.push(old); if (hist.length > 40) hist.shift(); Object.assign(house, c); P = p; save(); return true; }
let whole = false;
function fitView(wide) { whole = !wide; $('fit').textContent = whole ? 'قرّب' : 'كلها'; const s = $('stage').firstElementChild, w = +s.dataset.w, h = +s.dataset.h, W = $('stage').clientWidth, T = $('stage').clientHeight; if (!W) return; const kw = W / w, kh = T / h, k = wide && W < 700 ? kw : Math.min(kw, kh); $('fit').hidden = W >= 700 || h * kw <= T; view = { k, x: (W - w * k) / 2, y: h * k > T ? 0 : (T - h * k) / 2 }; place(); }
function place() { const s = $('stage').firstElementChild, w = +s.dataset.w, h = +s.dataset.h, W = $('stage').clientWidth, T = $('stage').clientHeight, k = view.k; const cl = (v, sz, box) => sz <= box ? (box - sz) / 2 : Math.min(0, Math.max(box - sz, v)); view.x = cl(view.x, w * k, W); view.y = cl(view.y, h * k, T); s.style.width = w * k + 'px'; s.style.height = h * k + 'px'; s.style.transform = `translate(${view.x}px,${view.y}px)`; }
{ const G = $('stage'), M = new Map(); let last, moved = 0, tgt = null, dg = null; const st = () => { const a = [...M.values()]; return a.length < 2 ? { ...a[0], d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
  const pos = e => { const r = G.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const zoom = (f, c) => { const s = G.firstElementChild, min = Math.min(G.clientWidth / s.dataset.w, G.clientHeight / s.dataset.h) * 0.98, k = Math.max(min, Math.min(160, view.k * f)), r = k / view.k; view = { k, x: c.x - (c.x - view.x) * r, y: c.y - (c.y - view.y) * r }; };
  G.addEventListener('pointerdown', e => { try { G.setPointerCapture(e.pointerId); } catch (_) {} if (!M.size) { moved = 0; tgt = e.target; const q = fmode && e.target.closest && e.target.closest('[data-g]'); dg = q ? { q, x: pos(e).x, y: pos(e).y, dx: 0, dy: 0 } : null; } else { moved = 99; if (dg) { dg.q.removeAttribute('transform'); dg = null; } } M.set(e.pointerId, pos(e)); last = st(); });
  G.addEventListener('pointermove', e => { if (!M.has(e.pointerId)) return; M.set(e.pointerId, pos(e)); const n = st(); moved += Math.abs(n.x - last.x) + Math.abs(n.y - last.y); if (moved < 8) return; if (dg) { dg.dx = (n.x - dg.x) / view.k; dg.dy = (n.y - dg.y) / view.k; dg.q.setAttribute('transform', `translate(${dg.dx} ${dg.dy})`); last = n; return; } view.x += n.x - last.x; view.y += n.y - last.y; if (n.d && last.d) zoom(n.d / last.d, n); last = n; place(); });
  const up = e => { if (!M.delete(e.pointerId)) return; if (M.size) last = st(); else if (dg) { const d = dg; dg = null; if (e.type !== 'pointerup') d.q.removeAttribute('transform'); else if (moved < 8) moveFurn(d.q.dataset.g, 0, 0, 1); else moveFurn(d.q.dataset.g, d.dx, -d.dy, 0); } else if (e.type === 'pointerup' && moved < 8 && tgt && tgt.dataset && tgt.dataset.key) roomSheet(tgt.dataset.key); }; G.addEventListener('pointerup', up); G.addEventListener('pointercancel', up);
  G.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 0.9 : 1.1, pos(e)); place(); }, { passive: false });
  new ResizeObserver(() => { if (tab === 'plan' && cur === 'house' && view) fitView(1); }).observe(G); }

// ---------- تعديل غرفة ----------
function roomSheet(key) {
  if (house.tip < 2) { house.tip = 2; save(); } sel = key; plan(); const r = P.floors[fl].rooms.find(q => q.key === key); if (!r) return; const band = r.band || 'B', V = house.V, k = fl ? 1 : 0;
  const can = r.slot ? KINDS[k].filter(t => t !== r.t && makePlan(house.req, { ...V, set: { ...V.set, [key]: t } }) && !(r.t === 'kitchen' && P.floors.flatMap(f => f.rooms).filter(q => q.t === 'kitchen').length < 2)) : [];
  const adj = d => ({ ...V, adj: { ...V.adj, [band]: r2(((V.adj || {})[band] || 0) + d) } }), okP = !!makePlan(house.req, adj(0.2)), okM = !!makePlan(house.req, adj(-0.2)), ot = r.slot ? P.floors[fl].rooms.filter(q => q.slot && q.key !== key && q.t !== r.t && makePlan(house.req, { ...V, set: { ...V.set, [key]: q.t, [q.key]: r.t } })) : [];
  sheet(`<h2>${esc(r.name)}</h2><p class="note" style="margin-top:-6px">${f1(net(r.w))} × ${f1(net(r.h))} متر، ${f1(net(r.w) * net(r.h))} م²</p>
  <div class="st"><span>العمق</span><div><button id="ap" ${okP ? '' : 'disabled'} aria-label="كبّر">+</button><b>${f1(net(r.h))}</b><button id="am" ${okM ? '' : 'disabled'} aria-label="صغّر">−</button></div></div>${okP ? '' : '<p class="note">ماكو مكان تكبر أكثر. صغّر غرفة ثانية أول.</p>'}
  <label>الاسم<input class="tx" id="rn" maxlength="18" value="${esc(r.name)}"></label>
  ${ot.length ? `<h2 style="margin-top:14px">بدّل مكانها ويا</h2><div class="row" id="sw">${ot.map(q => `<button data-k="${q.key}">${esc(q.name)}</button>`).join('')}</div>` : ''}
  ${can.length ? `<h2 style="margin-top:14px">خليها</h2><div class="row" id="kd">${can.map(t => `<button data-k="${t}">${NAMES[t]}</button>`).join('')}</div>` : ''}<button class="full go" id="ok">تم</button>`);
  const again = V => { if (change({ V })) { plan(); roomSheet(key); } }, drop = (...ks) => { const n = { ...(V.names || {}) }; ks.forEach(q => delete n[q]); return n; };
  $('ap').onclick = () => again(adj(0.2)); $('am').onclick = () => again(adj(-0.2)); $('ok').onclick = shut;
  $('rn').onchange = () => { const v = $('rn').value.trim(); if (v && v !== r.name) { change({ V: { ...house.V, names: { ...house.V.names, [key]: v } } }); plan(); } };
  if ($('sw')) $('sw').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = P.floors[fl].rooms.find(z => z.key === b.dataset.k); change({ V: { ...V, names: drop(key, q.key), set: { ...V.set, [key]: q.t, [q.key]: r.t } } }); shut(); toast('تبدّلت الأماكن.'); };
  if ($('kd')) $('kd').onclick = e => { const b = e.target.closest('button'); if (!b) return; change({ V: { ...V, names: drop(key), set: { ...V.set, [key]: b.dataset.k } } }); shut(); toast('صارت ' + NAMES[b.dataset.k] + '.'); };
}
function sheet(h) { $('sheet').innerHTML = h; $('shade').hidden = false; }
function shut() { const a = document.activeElement; if (a && a.blur) a.blur(); $('shade').hidden = true; if (sel) { sel = null; if (tab === 'plan') plan(); } }
$('shade').onclick = e => { if (e.target === $('shade')) shut(); };

// ---------- المجسم ----------
function three(keep) {
  const N = P.floors.length; d3.fl = Math.min(d3.fl, N - 1);
  const wk = d3.mode === 'walk'; $('walk').hidden = !wk;
  if (wk) { $('dt').innerHTML = '<button data-o="1" class="go">اطلع</button>' + P.floors.map((_, i) => `<button data-j="${i}">${N > 1 ? FLOORS[i] : 'ادخل البيت'}</button>`).join('') + `<button data-n="1" class="${d3.night ? 'on' : ''}">ليل</button>`; } else $('dt').innerHTML = `<button data-w="1" class="go">تمشّى بالبيت</button><button data-o="1" class="${d3.mode === 'out' ? 'on' : ''}">من برّه</button>` + P.floors.map((_, i) => `<button data-f="${i}" class="${d3.mode === 'in' && d3.fl === i ? 'on' : ''}">${N > 1 ? FLOORS[i] : 'من جوّه'}</button>`).join('') + (d3.mode === 'in' ? `<span class="sep"></span><button data-l="1" class="${d3.labels ? 'on' : ''}">الأسماء</button>` : '');
  $('fs').hidden = d3.mode !== 'out'; $('fs').innerHTML = `<button data-n="1" class="${d3.night ? 'on' : ''}">ليل</button>` + Object.entries(FACADES).map(([k, q]) => `<button data-s="${k}" class="${house.style === k ? 'on' : ''}"><span class="sw" style="background:${q.dot}"></span>${q.n}</button>`).join('');
  try { if (!v3) v3 = new View3D($('three')); v3.size(); v3.build(P, { ...d3, style: house.style, poly: house.lot.poly }, keep); v3.onmove = where; if (wk) where(); } catch (e) { v3 = null; $('three').innerHTML = '<p class="in">هالجهاز ما يعرض المجسم. الخارطة تشتغل عادي.</p>'; }
}
function where() { const r = v3 && v3.at(); $('wn').textContent = !v3 || !v3.w ? '' : r ? r.name || NAMES[r.t] || '' : 'الشارع'; }
// عصا المشي، والأسهم بالكيبورد
{ const J = $('joy'), K = J.firstElementChild, R = 46, ks = {}; let id = null, c; const set = (x, y) => { K.style.transform = `translate(${x * R}px,${-y * R}px)`; if (v3 && v3.w) v3.go(x, y); };
  J.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; J.setPointerCapture(id); const r = J.getBoundingClientRect(); c = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); });
  const mv = e => { if (e.pointerId !== id) return; let x = (e.clientX - c[0]) / R, y = -(e.clientY - c[1]) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < 0.15) x = y = 0; set(x, y); }; J.addEventListener('pointermove', mv);
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) J.addEventListener(t, e => { if (e.pointerId === id) { id = null; set(0, 0); } });
  const key = d => e => { const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' }[e.key]; if (!k || cur !== 'house' || tab !== 'd3' || d3.mode !== 'walk' || /INPUT|SELECT/.test(e.target.tagName)) return; e.preventDefault(); ks[k] = d; set((ks.r || 0) - (ks.l || 0), (ks.u || 0) - (ks.d || 0)); }; document.addEventListener('keydown', key(1)); document.addEventListener('keyup', key(0)); }
$('dt').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { d3.night = !d3.night; return three(true); } if (b.dataset.j) return v3 && v3.w && v3.jump(+b.dataset.j); if (b.dataset.w) { d3.mode = 'walk'; three(); if (!d3.tip) { d3.tip = 1; toast('الدائرة للمشي، واسحب الشاشة حتى تلتفت.'); } return; } if (b.dataset.l) { d3.labels = !d3.labels; return three(true); } if (b.dataset.o) d3.mode = 'out'; else { d3.mode = 'in'; d3.fl = +b.dataset.f; } three(); };
$('fs').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.n) { d3.night = !d3.night; three(true); } else if (b) { house.style = b.dataset.s; save(); three(true); } };

// ---------- الكلفة والكميات ----------
let CS = { lv: 'mid', by: 'self', mat: 'brick', city: 'iq', own: {} }; try { const c = JSON.parse(localStorage.getItem('bayti-cost-2')); if (c && LEVELS[c.lv] && PRICES.w[c.city] && c.own) CS = { ...CS, ...c }; if (!MASON[CS.mat]) CS.mat = 'brick'; } catch (e) {}
// التطبيق يجيب آخر أسعار منشورة وحده، وتبقى محفوظة بلا إنترنت
if (A || window.BAYTI_SITE) { try { takePrices(JSON.parse(localStorage.getItem('bayti-prices-1'))); } catch (e) {} fetch('https://alaa1981q-droid.github.io/kharita/prices.json?' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : 0).then(n => { if (n && takePrices(n)) localStorage.setItem('bayti-prices-1', JSON.stringify(n)); }).catch(() => {}); }
function qty() {
  const q = quantities(P, CS.mat), gr = P.floors[0].rooms.filter(r => !OPEN.has(r.t)).reduce((a, r) => a + r.w * r.h, 0), pr = house.price || (house.price = {});
  $('qb').innerHTML = `<div class="big"><div><b>${f1(house.lot.area)} م²</b><span>الأرض</span></div><div><b>${Math.round(q.built)} م²</b><span>البناء كله</span></div><div><b>${Math.round(gr / house.lot.area * 100)}%</b><span>البناء من الأرض</span></div></div>
  <h2>شگد يكلف تقريباً؟</h2><div class="cost"><b id="cv"></b><span id="cn"></span></div>
  <div class="seg" id="lv">${Object.entries(LEVELS).map(([k, q]) => `<button type="button" data-k="${k}">${q[0]}</button>`).join('')}</div><p class="note" id="ln"></p><div class="seg" id="mat">${Object.entries(MASON).map(([k, m]) => `<button type="button" data-k="${k}">${m.n}</button>`).join('')}</div><div class="seg" id="by"><button type="button" data-k="self">أبني بنفسي</button><button type="button" data-k="con">ويا مقاول</button></div>
  <label style="margin-top:10px">أجور العمال حسب المحافظة<select id="city">${Object.entries(PRICES.w).map(([k, q]) => `<option value="${k}">${q[0]}</option>`).join('')}</select></label>
  <div id="ct"></div><button type="button" id="cr" class="full">رجّع الأسعار الأصلية</button>
  <p class="note">أسعار المواد والأجور من نشرة هيأة الإحصاء العراقية، ${esc(PRICES.date)}. اللي عليه نجمة (*)، وأيام الشغل، تقدير من عدنا. السعر بالألف دينار، واضغط على أي سعر حتى تكتب سعر منطقتك. ما محسوب سعر الأرض والسياج والتبريد والأثاث، فخلّي 15% احتياط.</p>
  <details ${pr.a || pr.b ? 'open' : ''}><summary>عندك سعر من مقاول؟ اكتبه هنا</summary><div class="two"><label>متر الهيكل (دينار)<input id="p1" type="text" inputmode="numeric" autocomplete="off" value="${esc(pr.a || '')}"></label><label>متر التشطيب (دينار)<input id="p2" type="text" inputmode="numeric" autocomplete="off" value="${esc(pr.b || '')}"></label></div><p id="tot"></p></details>
  <p class="note">الكميات محسوبة على ${q.cols} عمود وجسور بينهن، حائط خارجي 24 سم وداخلي 12، ارتفاع 3 متر وسقف 20 سم. الكونكريت كله ${Math.round(q.conc)} م³. للتخمين بس، والمهندس يحسب الكميات المضبوطة.</p>
  ${P.floors.map((F, i) => `<h2>قياسات الطابق ${FLOORS[i]}</h2><table>${F.rooms.filter(r => r.name && !['corr', 'lobby', 'side', 'well'].includes(r.t)).map(r => `<tr><td>${esc(r.name)}</td><td dir="ltr">${f1(net(r.w))} × ${f1(net(r.h))}</td></tr>`).join('')}</table>`).join('')}
  <p class="note">${SUN[house.dir]}</p><p class="note">هاي خارطة أولية حتى ترتب أفكارك. قبل البناء لازم مهندس يوافق على الأساس والأعمدة والحديد، وتاخذ إجازة البناء.</p>`;
  const t = () => { const a = num($('p1').value) || 0, b = num($('p2').value) || 0; pr.a = a || ''; pr.b = b || ''; save(); const v = Math.round(q.built * (a + b) / 100000) * 100000; $('tot').textContent = v ? (v >= 1e6 ? (v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' مليون دينار تقريباً' : v.toLocaleString('en-US') + ' دينار تقريباً') : ''; }; $('p1').oninput = $('p2').oninput = t; t();
  const nf = (v, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d }), keep = () => { try { localStorage.setItem('bayti-cost-2', JSON.stringify(CS)); } catch (_) {} };
  const show = tbl => { const c = costOf(q.raw, { ...CS, style: house.style }), mil = v => Math.round(v / 1000); // بالألف ← بالمليون
    $('cv').textContent = `${nf(mil(c.total))} مليون دينار تقريباً`; $('cn').textContent = `يعني بين ${nf(mil(c.total * 0.9))} و${nf(mil(c.total * 1.1))} مليون، والمتر ${nf(Math.round(c.total / q.built / 5) * 5)} ألف`; $('ln').textContent = LEVELS[CS.lv][1]; $('city').value = CS.city; $('cr').hidden = !Object.keys(CS.own).length;
    for (const k of ['lv', 'by', 'mat']) document.querySelectorAll(`#${k} button`).forEach(b => { b.classList.toggle('on', b.dataset.k === CS[k]); b.setAttribute('aria-pressed', b.dataset.k === CS[k]); });
    if (tbl) $('ct').innerHTML = c.groups.map(g => `<h2>${g.name} <small data-g="${g.k}"></small></h2><div class="ctb"><i>البند</i><i>الكمية</i><i>السعر</i><i>بالمليون</i>${g.rows.map(w => `<b>${w.name}</b><span>${nf(w.qty, w.qty < 100 ? 1 : 0)} <small>${w.unit}</small></span><input id="pr-${w.k}" data-k="${w.k}" type="text" inputmode="decimal" autocomplete="off" aria-label="سعر ${esc(w.name)} بالألف" value="${nf(w.price, 1)}"><span class="s" data-s="${w.k}"></span>`).join('')}</div>`).join('') + '<table id="cx"></table>';
    for (const g of c.groups) { document.querySelector(`[data-g=${g.k}]`).textContent = nf(g.sum / 1000, 1) + ' مليون'; for (const w of g.rows) document.querySelector(`[data-s=${w.k}]`).textContent = nf(w.sum / 1000, 1); }
    $('cx').innerHTML = c.extra.map(x => `<tr><td>${x[0]}</td><td>${nf(x[1] / 1000, 1)} <small>مليون</small></td></tr>`).join(''); };
  for (const k of ['lv', 'by', 'mat']) $(k).onclick = e => { const b = e.target.closest('button'); if (b) { CS[k] = b.dataset.k; keep(); if (k === 'mat') { const y = $('v-qty').scrollTop; qty(); $('v-qty').scrollTop = y; } else show(1); } };
  $('ct').oninput = e => { const i = e.target, k = i.dataset.k, v = num(i.value), id = ownKey(k, { ...CS, style: house.style }); if (v) CS.own[id] = v; else delete CS.own[id]; keep(); show(); }; $('city').onchange = () => { CS.city = $('city').value; keep(); show(1); }; $('cr').onclick = () => { CS.own = {}; keep(); show(1); toast('رجعت الأسعار الأصلية.'); }; show(1);
}

// ---------- الحفظ والمشاركة ----------
let emb = null; const b64 = async u => { const r = await fetch(u), b = await r.blob(); return new Promise(k => { const f = new FileReader(); f.onload = () => k(f.result); f.readAsDataURL(b); }); };
async function sheetSvg(i, w) { // ورقة وحدة لكل طابق
  if (!emb) emb = { ar: await b64('fonts/ar.woff2'), la: await b64('fonts/la.woff2'), sig: await b64('dark.png') };
  const s = draw(P, i, { dir: house.dir, poly: house.lot.poly, sides: house.lot.sides, bw }), vb = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), W = 1240, HH = 1754, top = 170, bot = 150, k = Math.min((W - 90) / vb[2], (HH - top - bot) / vb[3]), pw = vb[2] * k, ph = vb[3] * k;
  const inner = s.replace('<svg ', `<svg x="${(W - pw) / 2}" y="${top + (HH - top - bot - ph) / 2}" width="${pw}" height="${ph}" `);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}" font-family="Alexandria"><style>@font-face{font-family:Alexandria;src:url(${emb.ar});font-weight:400 700;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:Alexandria;src:url(${emb.la});font-weight:400 700;unicode-range:U+0000-00FF}</style><rect width="${W}" height="${HH}" fill="#fff"/><rect width="${W}" height="126" fill="${bw ? '#fff' : '#1d56b3'}"/><text x="${W - 45}" y="52" font-size="40" font-weight="700" fill="${bw ? '#111' : '#fff'}" direction="rtl" dominant-baseline="central">${esc(house.name)}</text><text x="${W - 45}" y="98" font-size="25" fill="${bw ? '#111' : '#fff'}" direction="rtl" dominant-baseline="central">الطابق ${FLOORS[i]}، مساحة الأرض ${f1(house.lot.area)} م²</text>${inner}<image href="${emb.sig}" x="45" y="${HH - 128}" height="100" width="190" preserveAspectRatio="xMinYMid meet"/><text x="${W - 45}" y="${HH - 82}" font-size="21" fill="#444" direction="rtl" dominant-baseline="central">خارطة أولية، ويراجعها مهندس قبل البناء.</text></svg>`;
}
async function png(i, z = 1) { const s = await sheetSvg(i), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); await new Promise(r => setTimeout(r, 250)); const c = document.createElement('canvas'); c.width = 1240 * z; c.height = 1754 * z; const g = c.getContext('2d', { willReadFrequently: true }); /* بلاها يعلّگ المجسم بعد الطباعة بالأندرويد */ g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.93); }
const pages = async () => { const L = []; for (let i = 0; i < P.floors.length; i++) L.push(await png(i, 1.5)); return L; };
// طباعة كل الطوابق على ورق A4، كل طابق بورقة
async function printA4() {
  if (!A && window.self !== window.top) return toast('الطباعة ما تشتغل من هالرابط. استعمل تطبيق الموبايل، أو احفظ الصورة من زر المشاركة واطبعها.');
  toast('لحظة، أجهّز الورق…', 1);
  try { const L = await pages(); if (A && A.print) { if (!A.print(file('خارطة') + '.pdf', JSON.stringify(L.map(u => u.split(',')[1])))) toast('ما انفتحت الطباعة. جرّب مرة ثانية.'); else $('toast').hidden = true; return; }
    $('paper').innerHTML = L.map(u => `<img alt="" src="${u}">`).join(''); await Promise.all([...$('paper').children].map(m => m.decode())); $('toast').hidden = true; window.print(); } catch (e) { toast('ما گدرت أجهّز الطباعة. جرّب مرة ثانية.'); }
}
const file = s => (house.name + ' ' + s).replace(/[\\/:*?"<>|]/g, ' ');
$('share').onclick = () => {
  const i = tab === 'd3'; sheet(`<h2>حفظ ومشاركة</h2><button class="full ${i ? '' : 'go'}" data-x="prn">اطبع الخارطة على ورق A4</button>${i ? '<button class="full go" data-x="s3">شارك صورة المجسم</button><button class="full" data-x="v3">احفظ صورة المجسم بالموبايل</button>' : ''}<button class="full" data-x="spdf">شارك الخارطة ملف PDF (كل الطوابق)</button><button class="full" data-x="simg">شارك صورة الطابق ${FLOORS[fl]}</button><button class="full" data-x="vimg">احفظ صورة الطابق ${FLOORS[fl]} بالموبايل</button><button class="full" data-x="no">إلغاء</button>`);
  if (!A) $('sheet').innerHTML = `<h2>صورة ${i ? 'المجسم' : 'الخارطة'}</h2><p class="note">اضغط ضغطة طويلة على الصورة حتى تحفظها أو تشاركها.</p>${i ? '' : '<button class="full go" data-x="prn" style="margin-bottom:12px">اطبع الخارطة على ورق A4</button>'}<div id="pv">لحظة…</div><button class="full" data-x="no">تم</button>`;
  if (!A) (i ? Promise.resolve(v3.shot()) : png(fl)).then(u => { if ($('pv')) $('pv').innerHTML = `<img alt="صورة للحفظ" src="${u}">`; }, () => { if ($('pv')) $('pv').textContent = 'ما گدرت أسوّي الصورة.'; });
};
$('sheet').addEventListener('click', async e => {
  const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; if (x === 'no') return shut(); shut(); if (x === 'prn') return printA4(); toast('لحظة، أجهّزها…', 1);
  try { const J = u => u.split(',')[1]; let ok = true;
    if (x === 's3') ok = A.share(file('مجسم') + '.jpg', 'image/jpeg', J(v3.shot())); else if (x === 'v3') { ok = A.save(file('مجسم') + '.jpg', J(v3.shot())); if (ok === 1) return toast('انحفظت بالصور، بألبوم «خارطة بيتك».'); }
    else if (x === 'spdf') { ok = A.pdf(file('خارطة') + '.pdf', JSON.stringify((await pages()).map(J))); }
    else if (x === 'simg') ok = A.share(file(FLOORS[fl]) + '.jpg', 'image/jpeg', J(await png(fl))); else { ok = A.save(file(FLOORS[fl]) + '.jpg', J(await png(fl))); if (ok === 1) return toast('انحفظت بالصور، بألبوم «خارطة بيتك».'); }
    if (!ok) toast('ما صار. جرّب مرة ثانية.'); else $('toast').hidden = true; } catch (err) { toast('ما گدرت أجهّز الملف. جرّب مرة ثانية.'); }
});
function rename() { sheet(`<h2>اسم البيت</h2><input class="tx" id="nn" maxlength="30" value="${esc(house.name)}"><button class="full go" id="ns">احفظ الاسم</button>`); $('ns').onclick = () => { const v = $('nn').value.trim(); if (v) { house.name = v; save(); $('hn').textContent = v; } shut(); }; }
function editReq() { S = oldForm(house.form); step = 1; editing = house; $('ft').textContent = 'غيّر الطلب'; form(true); go('form'); if (house.V.set || house.V.adj || house.V.names) toast('إذا ترسم من جديد، تبديلات الغرف ترجع من البداية.'); }
// التحديث: يقارن نسختنا ويا النسخة المنشورة
const HOME = 'https://alaa1981q-droid.github.io/kharita/';
$('upd').onclick = async () => {
  if (!A && !window.baytiUpdate) return location.reload();
  toast('أدوّر على نسخة جديدة…', 1); let r;
  if (window.baytiUpdate) { // نسخة الموقع: التعديل ينزل وحده بلا ملف
    const u = await baytiUpdate(); if (u === 'new') return toast('نزلت نسخة جديدة، وهسه تنفتح.', 1);
    if (u === 'off') return toast('ماكو إنترنت. شبّك وجرّب مرة ثانية.'); if (!A) return toast('ماكو نسخة جديدة. عندك الإصدار ' + VER + '.'); }
  try { r = await fetch(HOME + 'version.json?' + Date.now(), { cache: 'no-store' }); } catch (e) { return toast('ماكو إنترنت. شبّك وجرّب مرة ثانية.'); }
  let v = null; try { if (r.ok) v = await r.json(); } catch (e) {}
  if (!v || !(v.code > A.version())) return toast('ماكو نسخة جديدة. عندك الإصدار ' + VER + '.');
  $('toast').hidden = true; sheet(`<h2>نزلت نسخة جديدة: ${esc(v.name)}</h2><p>${esc(v.note || 'بيها تحسينات جديدة.')}</p><p class="note">ينزل ملف التطبيق، افتحه واختار «تحديث». بيوتك المحفوظة تبقى.</p><button class="full go" id="un">نزّل النسخة الجديدة</button><button class="full" data-x="no">بعدين</button>`);
  $('un').onclick = () => { shut(); location.href = HOME + 'kharitat-baytak.apk'; };
};
function back() { if (!$('shade').hidden) { shut(); return true; } if (cur === 'form') { if (step === 2) { step = 1; form(); $('form').scrollTop = 0; } else if (editing) { go('house'); render(); } else go('home'); return true; } if (cur === 'house' && tab === 'd3' && d3.mode === 'walk') { d3.mode = 'out'; three(); return true; } if (cur === 'house' && fmode) { fmode = false; plan(); return true; } if (cur === 'house') { go('home'); return true; } return false; }
window.baytiBack = back; window.bayti3d = () => v3; window.baytiPlan = () => P; document.querySelectorAll('[data-back]').forEach(b => b.onclick = back);
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
home();
// صورة الواجهة: hero.jpg مرسومة من نفس المجسم
const im = new Image(); im.alt = ''; im.src = 'hero.jpg'; im.onload = () => $('hero').prepend(im);
}
