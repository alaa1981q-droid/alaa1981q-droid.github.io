// ---------- أسعار الكلفة: مثل ورقة إكسل، الكمية × السعر ----------
// المصدر: هيأة الإحصاء ونظم المعلومات الجغرافية (ihsa.gov.iq)، نشرة أسعار المواد الإنشائية وأجور العاملين الشهرية.
// كل الأرقام بالألف دينار. لما تطلع نشرة جديدة: بدّل date والأسعار والأجور هنا بس.
const PRICES = {
  date: 'تشرين الثاني 2026',
  // سعر واحد، أو [اقتصادي، متوسط، فاخر]
  m: { bricks: 195, blockB: 669, blockS: 561, thermo: 1964, steel: 1150, cement: 142, sand: 21, gravel: 21, form: 12,
    tile: [10, 16, 33], plas: 2, paint: [1.5, 2.5, 5], door: [98, 135, 172], win: [83, 99, 131], bath: [210, 600, 1005], pipe: [300, 400, 600], kit: [1500, 3000, 8000], elec: [15, 25, 45], step: 32, roof: 14, tank: 290,
    ept: [30, 50, 90], ws: [4, 5.5, 8.5], wd: [7, 9, 13.5], mh: [50, 70, 100],
    face: { yellow: 18, red: 18, stone: 40, marble: 54, white: 6, grey: 8 } }, // تغليف متر الواجهة حسب شكلها
  // الأثاث والأجهزة، القطعة بالألف [اقتصادي، متوسط، فاخر]. الأجهزة من أسعار متاجر عراقية (الريان وغيره) كانون الأول 2026، والأثاث تقدير من إعلانات ومعارض
  f: { bed2: [350, 700, 1500], bed1: [150, 280, 550], bunk: [250, 450, 850], crib: [100, 180, 350], ward: [450, 850, 1800], ward2: [200, 380, 750], dress: [150, 300, 600], night: [40, 80, 180],
    sofa3: [300, 550, 1200], sofa2: [220, 400, 850], arm: [130, 250, 500], corner: [650, 1200, 2500], arab: [250, 450, 900], cof: [50, 120, 300], rug: [60, 150, 450], tv: [80, 180, 400],
    din6: [435, 700, 1800], din4: [250, 450, 1000], din8: [650, 1100, 2600], isl: [400, 800, 1800], frig: [650, 1100, 1750], frz: [420, 490, 800], cook: [300, 450, 725], dish: [390, 575, 1000], wcool: [90, 150, 280],
    ac: [650, 850, 1250], scr: [450, 520, 900], wash: [180, 550, 900], cool: [150, 250, 450], heat: [35, 100, 200],
    desk: [120, 250, 600], book: [100, 220, 500], shoe: [50, 100, 220], plant: [15, 30, 75], lamp: [25, 50, 120], gset: [120, 250, 600], swing: [150, 280, 600] },
  // أجرة اليوم: [الأسطة، العامل]
  w: { iq: ['معدل العراق', 62, 24.7], bgd: ['بغداد', 75, 25], bas: ['البصرة', 50, 25], nin: ['نينوى', 50, 25], kir: ['كركوك', 50, 25], diy: ['ديالى', 75, 25], anb: ['الأنبار', 70, 20], bab: ['بابل', 75, 25], kar: ['كربلاء', 75, 25], was: ['واسط', 45, 25], sal: ['صلاح الدين', 45, 25], naj: ['النجف', 60, 25], qad: ['القادسية (الديوانية)', 75, 25], mut: ['المثنى', 60, 25], thi: ['ذي قار', 60, 25], may: ['ميسان', 65, 25] },
};
const LEVELS = { shell: ['هيكل بس', 'أساس وحيطان وسقوف، بلا تشطيب.'], eco: ['اقتصادي', 'هيكل وتشطيب بسيط، جاهز للسكن.'], mid: ['متوسط', 'هيكل وتشطيب زين، جاهز للسكن.'], lux: ['فاخر', 'هيكل وتشطيب راقي ومواد غالية، جاهز للسكن.'] };
// [الاسم، الوحدة، الكمية]، والنجمة = سعره مو بالنشرة، تقدير من عدنا
const ITEMS = [
  ['m1', 'مواد الهيكل', { bricks: ['الطابوق', 'ألف', 'bricks'], blockB: ['بلوك كبير', 'ألف', 'blockB'], blockS: ['بلوك صغير', 'ألف', 'blockS'], thermo: ['ثرمستون', 'ألف', 'thermo'], steel: ['الحديد', 'طن', 'steel'], cement: ['السمنت', 'طن', 'cement'], sand: ['الرمل', 'م³', 'sand'], gravel: ['الحصو', 'م³', 'gravel'], form: ['خشب القالب *', 'م²', 'built'] }],
  ['w1', 'أجور الهيكل', { sk1: ['الأسطوات', 'يوم', 'sk1'], un1: ['العمال', 'يوم', 'un1'] }],
  ['m2', 'مواد التشطيب', { tile: ['كاشي وسيراميك', 'م²', 'tiles'], plas: ['جص وبورك', 'م²', 'plaster'], paint: ['الصبغ *', 'م²', 'plaster'], door: ['الأبواب', 'م²', 'doorA'], win: ['الشبابيك', 'م²', 'winA'], bath: ['طقم الحمام', 'حمام', 'baths'], ws: ['بواري الماي *', 'متر', 'ws'], wd: ['بواري المجاري *', 'متر', 'wd'], mh: ['منهولات *', 'منهول', 'mh'], kit: ['كاونتر مطبخ *', 'مطبخ', 'kitchen'], ept: ['نقاط الكهرباء *', 'نقطة', 'ept'], step: ['صبات الدرج', 'درجة', 'steps'], roof: ['عازل السطح', 'م²', 'top'], tank: ['خزان الماء', 'خزان', 'tank'], face: ['تغليف الواجهة', 'م²', 'face'] }],
  ['w2', 'أجور التشطيب', { sk2: ['الأسطوات', 'يوم', 'sk2'], un2: ['العمال', 'يوم', 'un2'] }],
];
// شغل الأسطة والعامل بالأيام لكل وحدة (تقدير)
const WORK = { face: [0.2, 0.2], conc: [2, 2.5], plaster: [0.1, 0.075], tile: [0.085, 0.085], elec: [0.1, 0.1], bath: [4, 4] };
const WASTE = 0.1, CONTRACTOR = 0.2; // نقل وهدر بالمواد، وربح المقاول
const wageOf = (id, city) => PRICES.w[city][id[0] === 's' ? 1 : 2], isWage = id => /^(sk|un)\d$/.test(id);
// السعر اللي يكتبه المستخدم: ينحفظ لوحده، وإذا يختلف حسب المستوى أو المحافظة ينحفظ إلها بس
const ownKey = (id, c) => isWage(id) ? id.slice(0, 2) + ':' + c.city : Array.isArray(PRICES.m[id]) ? id + ':' + c.lv : typeof PRICES.m[id] === 'object' ? id + ':' + c.style : id;
function costOf(raw, c) {
  const i = ['eco', 'mid', 'lux'].indexOf(c.lv), groups = ITEMS.filter(([k]) => k[1] === '1' || i >= 0).map(([k, name, R]) => {
    const rows = Object.entries(R).map(([id, [nm, unit, q]]) => { const p = PRICES.m[id], price = c.own[ownKey(id, c)] || (isWage(id) ? wageOf(id, c.city) : Array.isArray(p) ? p[i] : typeof p === 'object' ? p[c.style] : p); return { k: id, name: nm, unit, qty: raw[q], price, sum: raw[q] * price }; }).filter(r => r.qty > 0.001);
    return { k, name, rows, sum: rows.reduce((a, r) => a + r.sum, 0) }; });
  const mats = groups.filter(g => g.k[0] === 'm').reduce((a, g) => a + g.sum, 0), all = groups.reduce((a, g) => a + g.sum, 0), w = mats * WASTE, pr = c.by === 'con' ? (all + w) * CONTRACTOR : 0;
  return { groups, extra: [['نقل وهدر بالمواد 10%', w], ...(pr ? [['ربح المقاول 20%', pr]] : [])], total: all + w + pr };
}
// أسعار أحدث من ملف منشور (بنفس شكل PRICES). ما نقبل رقم يفرق أكثر من 3 مرات عن اللي عدنا
function takePrices(n) {
  const good = (a, b) => typeof a === 'number' && a > b / 3 && a < b * 3; let k = 0;
  if (!n || typeof n.date !== 'string' || n.date.length > 30) return 0;
  for (const id in n.m || {}) { const o = PRICES.m[id], v = n.m[id]; if (typeof o === 'number' ? good(v, o) : Array.isArray(o) && Array.isArray(v) && v.length === 3 && v.every((x, i) => good(x, o[i])) || !Array.isArray(o) && typeof o === 'object' && v && Object.keys(o).every(x => good(v[x], o[x]))) { PRICES.m[id] = v; k++; } }
  for (const id in n.f || {}) { const o = PRICES.f[id], v = n.f[id]; if (Array.isArray(o) && Array.isArray(v) && v.length === 3 && v.every((x, i) => good(x, o[i]))) { PRICES.f[id] = v; k++; } }
  for (const c in n.w || {}) { const o = PRICES.w[c], v = n.w[c]; if (o && Array.isArray(v) && good(v[1], o[1]) && good(v[2], o[2])) { PRICES.w[c] = [o[0], v[1], v[2]]; k++; } }
  if (k) PRICES.date = n.date; return k;
}
