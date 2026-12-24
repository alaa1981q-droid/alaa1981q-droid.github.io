// الجهات: الشمس والقبلة، وتقييم الخارطة. الزاوية من الشمال ومع عقرب الساعة
const AZ = { n: 0, ne: 45, e: 90, se: 135, s: 180, sw: 225, g: 270, nw: 315 }, DIRN = { n: 'شمال', ne: 'شمال شرق', e: 'شرق', se: 'جنوب شرق', s: 'جنوب', sw: 'جنوب غرب', g: 'غرب', nw: 'شمال غرب' };
const CITY = { iq: [33.3, 44.4], bgd: [33.31, 44.37], bas: [30.51, 47.78], nin: [36.34, 43.13], kir: [35.47, 44.39], diy: [33.75, 44.64], anb: [33.43, 43.3], bab: [32.48, 44.43], kar: [32.61, 44.02], was: [32.51, 45.82], sal: [34.6, 43.68], naj: [32, 44.33], qad: [31.99, 44.93], mut: [31.32, 45.28], thi: [31.05, 46.26], may: [31.84, 47.14] };
const mod = a => ((a % 360) + 360) % 360, adiff = (a, b) => Math.abs(mod(a - b + 180) - 180);
function qibla(city) { const [la, lo] = (CITY[city] || CITY.iq).map(v => v * Math.PI / 180), k = 21.4225 * Math.PI / 180, d = 39.8262 * Math.PI / 180 - lo; return mod(Math.atan2(Math.sin(d), Math.cos(la) * Math.tan(k) - Math.sin(la) * Math.cos(d)) * 180 / Math.PI); }
// زاوية الشارع A: جهة -y بالرسم. اليسار A+90، الورة A+180، اليمين A-90
const azOf = (p, o, s) => mod((AZ[p.dir || 's']) + (o === 'h' ? (s < 0 ? 0 : 180) : s < 0 ? 90 : -90));
// هل ندوّر المرافق على الجنب حتى ما تصير على خط القبلة؟
function wcSide(p) { const q = qibla(p.city), A = AZ[p.dir || 's'], off = a => Math.min(adiff(a, q), adiff(a + 180, q)); return off(A) < off(A + 90); }
const winAz = (p, w) => azOf(p, w.o, (w.o === 'h' ? w.r.y + w.r.h / 2 : w.r.x + w.r.w / 2) > w.at ? -1 : 1);
const SUNK = az => az >= 315 || az < 45 ? 'n' : az < 135 ? 'e' : az < 225 ? 's' : 'g';
const SUNT = { n: ['بارد بالصيف', '#7fb2e5'], e: ['شمس الصبح', '#ffd45e'], s: ['دافي بالشتاء', '#ffb347'], g: ['حار العصر', '#ef6a3a'] };
// شمس كل غرفة حسب شبابيكها
function sunRooms(p, fl) { const F = p.floors[fl]; return F.rooms.filter(r => LIVE.has(r.t) || r.t === 'hall').map(r => { const K = {}; for (const w of F.wins) if (w.r === r) { const k = SUNK(winAz(p, w)); K[k] = (K[k] || 0) + w.w; } return { r, K, k: K.g ? 'g' : K.s ? 's' : K.e ? 'e' : K.n ? 'n' : '' }; }); }
// مكان الشمس بالصيف: [زاوية، ارتفاع]
const SUNP = { m: [83, 34], z: [180, 79], a: [277, 27] };

// ---------- التقييم ----------
// يرجّع { score, L: [{ k: 2 غلط مهم | 1 ملاحظة، t, fl, key }], ok: [..] }
function review(p) {
  const L = [], ok = [], add = (k, t, fl, r) => L.push({ k, t, fl, key: r && r.key }), nm = r => r.name || NAMES[r.t], N = p.floors.length, F0 = p.floors[0], multi = N > 1;
  const inn = p.floors.map(F => F.rooms.filter(r => !OPEN.has(r.t))), all = inn.flat(); if (!all.length) return { score: 0, L: [{ k: 2, t: 'الخارطة فارغة. ضيف غرف أول.', fl: 0 }], ok };
  // نمشي من الباب الرئيسي ونشوف شنو نوصل
  const id = (fl, r) => fl + '|' + r.key, seen = new Set(), Q = [], next = (F, r) => F.doors.flatMap(q => { const b = F.rooms.find(z => z !== q.into && z.t !== 'void' && touchR(z, q)); return q.into === r ? [b] : b === r ? [q.into] : []; }).filter(Boolean);
  const main = F0.doors.find(q => q.kind === 'main'); if (!main) add(2, 'ماكو باب رئيسي للبيت.', 0); else { Q.push([0, main.into]); seen.add(id(0, main.into)); }
  while (Q.length) { const [fl, r] = Q.pop(), go = (g, z) => { if (!seen.has(id(g, z))) { seen.add(id(g, z)); Q.push([g, z]); } }; for (const z of next(p.floors[fl], r)) go(fl, z); if (r.t === 'stairs') for (const g of [fl - 1, fl + 1]) { const z = p.floors[g] && p.floors[g].rooms.find(q => q.t === 'stairs'); if (z) go(g, z); } }
  if (multi && inn.some(L => !L.some(r => r.t === 'stairs'))) add(2, 'ماكو درج يوصل الطوابق.', 0);
  inn.forEach((R, fl) => { const F = p.floors[fl]; for (const r of R) {
    const has = F.doors.some(q => q.into === r || touchR(r, q)), w = F.wins.filter(q => q.r === r), a = net(r.w) * net(r.h), mn = Math.min(net(r.w), net(r.h)), mx = Math.max(net(r.w), net(r.h));
    if (!has) add(2, `«${nm(r)}» بلا باب.`, fl, r); else if (main && !seen.has(id(fl, r))) add(2, `«${nm(r)}» ما تنوصل من الباب الرئيسي.`, fl, r);
    if (LIVE.has(r.t) && !w.length) add(2, `«${nm(r)}» بلا شباك.`, fl, r); if (['bath', 'mbath', 'wc'].includes(r.t) && !w.length) add(2, `«${nm(r)}» بلا تهوية. ضيف شباك أو ساحبة هوا.`, fl, r);
    const need = { bed: [2.7, 9], kids: [2.6, 9], recep: [2.8, 11], living: [2.8, 10], hall: [2.4, 8], kitchen: [1.9, 6], dining: [2.4, 7], bath: [1.2, 2.2], mbath: [1.2, 2.5], wc: [0.9, 1.3], corr: [0.9, 0], lobby: [0.9, 0], entry: [1, 0] }[r.t];
    if (need && mn < need[0] - 0.05) add(1, `«${nm(r)}» ضيّقة: ${f1(mn)} متر، والمريح ${f1(need[0])} أو أكثر.`, fl, r); else if (need && a < need[1] - 0.2) add(1, `«${nm(r)}» صغيرة: ${f1(a)} م²، والمريح ${need[1]} أو أكثر.`, fl, r);
    if (LIVE.has(r.t) && mx / mn > 2.1) add(1, `«${nm(r)}» طويلة وضيّقة، ويصعب تأثيثها.`, fl, r);
    if (['bed', 'kids'].includes(r.t)) { const g = w.reduce((s, q) => s + (SUNK(winAz(p, q)) === 'g' ? q.w : 0), 0); if (g && g >= w.reduce((s, q) => s + q.w, 0) * 0.6) add(1, `«${nm(r)}» شباكها غرب، شمس العصر قوية بالصيف. يفيدها مظلة أو شباك أصغر.`, fl, r); }
    if (r.t === 'stairs' && r.h < 3.75) add(1, 'الدرج قصير، والدرجات تطلع عالية.', fl, r); if (fl) { const s = p.floors[fl - 1].rooms.filter(q => !OPEN.has(q.t)).reduce((s, q) => s + Math.max(0, Math.min(q.x + q.w, r.x + r.w) - Math.max(q.x, r.x)) * Math.max(0, Math.min(q.y + q.h, r.y + r.h) - Math.max(q.y, r.y)), 0) / (r.w * r.h); if (s < 0.85) add(s < 0.6 ? 2 : 1, `«${nm(r)}» طالعة ${Math.round((1 - s) * 100)}% على الهوا، وتحتها ماكو بناء يشيلها.`, fl, r); }
  }
    if (R.some(r => ['bed', 'kids'].includes(r.t)) && !R.some(r => ['bath', 'mbath'].includes(r.t))) add(1, `الطابق ${FLOORS[fl]} بيه نوم وما بيه حمام.`, fl);
    for (const q of F.doors) { if (q.kind !== 'door') continue; const b = F.rooms.find(z => z !== q.into && touchR(z, q)), T = [q.into.t, (b || {}).t]; if (T.some(t => t === 'wc' || t === 'bath') && T.some(t => ['kitchen', 'dining', 'recep'].includes(t))) add(1, `باب «${nm(q.into)}» ينفتح على «${nm(b || q.into)}»، والأحسن على الهول أو الممر.`, fl, q.into); if (q.w < 0.68) add(1, `باب «${nm(q.into)}» ضيّق: ${Math.round(q.w * 100)} سم.`, fl, q.into); }
    for (const g of new Set(furn(p, fl).map(i => i.g).filter(Boolean))) if (furnBad(p, fl, g) === 'هالقطعة تسد الباب.') { const u = g[0] === '+' && p.V.fa.find(q => '+' + q.id === g), r = F.rooms.find(q => q.key === (u ? u.k : g.split('/')[0])); add(1, `${u ? '«' + FUR[u.t][1] + '»' : g.split('/')[1]} يسد الباب بـ«${nm(r)}».`, fl, r); } });
  if (!all.some(r => r.t === 'kitchen')) add(2, 'ماكو مطبخ.', 0); if (!all.some(r => WET.includes(r.t) && r.t !== 'wash')) add(2, 'ماكو حمام.', 0);
  const lot = p.W * p.D, g = inn[0].reduce((s, r) => s + r.w * r.h, 0) / lot; if (g > 0.88) add(1, `البناء ماخذ ${Math.round(g * 100)}% من الأرض، وما يبقى مكان للهوا والضوء.`, 0);
  const lb = Math.max(0, ...structure(p).beams.flat().map(b => b.l)); if (lb > 7) add(1, `أكو جسر طوله ${f1(lb)} متر، يحتاج حديد أكثر. اسأل المهندس.`, 0);
  const wc = p.floors.flatMap((_, i) => furn(p, i)).filter(i => i.fx === 'wc'), qb = qibla(p.city), badQ = wc.filter(i => { const a = i.face === 'x' ? AZ[p.dir || 's'] + 90 : AZ[p.dir || 's']; return Math.min(adiff(a, qb), adiff(a + 180, qb)) < 20; }).length;
  if (wc.length && badQ) add(1, 'مكان المرافق قريب من خط القبلة، دوّره بالتنفيذ.', 0); if (wc.length && !badQ) ok.push('المرافق مو على خط القبلة.');
  if (main && !L.some(q => /ما تنوصل|بلا باب/.test(q.t))) ok.push('كل الغرف توصلها من الباب الرئيسي.'); if (!L.some(q => /بلا شباك|بلا تهوية/.test(q.t))) ok.push('كل غرفة بيها شباك وتهوية.'); if (!L.some(q => /ضيّقة|صغيرة/.test(q.t))) ok.push('قياسات الغرف مريحة.');
  L.sort((a, b) => b.k - a.k); const s = L.reduce((s, q) => s - (q.k === 2 ? 14 : 4), 100); return { score: Math.max(5, s), L, ok };
}
function touchR(r, q) { const h = q.o === 'h', lo = h ? r.x : r.y, hi = lo + (h ? r.w : r.h), p0 = h ? r.y : r.x, p1 = p0 + (h ? r.h : r.w); return (Math.abs(p0 - q.at) < 0.02 || Math.abs(p1 - q.at) < 0.02) && q.c > lo && q.c < hi; }
