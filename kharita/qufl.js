// النسخة الكاملة: المجاني = خارطة وحدة 2D. الباقي ينفتح برمز موقّع لهذا الجهاز بس (الرموز تطلع من kharita-rumuz/).
// QUFL_ON = false يطفي القفل عن الكل.
const QUFL_ON = true, QUFL_CALL = ''; // QUFL_CALL = شلون الزبون يوصلنا (ينتظر قرار الشيخ)
const KQ = (() => {
  const AB = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', PUB = { kty: 'EC', crv: 'P-256', x: 'axQNEQFdN2Wjo_OQAP7xx9r1XPkhe4j3ZKm_KuWxE24', y: 'TXlHjyFKroUevvq1H4UCl-GqpSEjRfSGWo1iphBQCBI' }, L = localStorage;
  const get = k => { try { return L.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { L.setItem(k, v); } catch (e) {} };
  let dev = get('bayti-dev'); if (!/^[0-9A-Z]{8}$/.test(dev || '')) { dev = [...crypto.getRandomValues(new Uint8Array(8))].map(b => AB[b & 31]).join(''); set('bayti-dev', dev); }
  // الحالة مخفية هنا، وما تتبدّل إلا برمز صحيح
  let exp = '', paid = false, to = '', cb = () => {}; const K = { on: QUFL_ON, dev: dev.slice(0, 4) + '-' + dev.slice(4), get exp() { return exp; }, get to() { return to; }, set changed(f) { cb = f; } };
  const un32 = s => { const o = []; let v = 0, n = 0; for (const c of s) { const i = AB.indexOf(c); if (i < 0) return null; v = (v << 5 | i) & 0xfff; n += 5; if (n >= 8) { n -= 8; o.push(v >> n & 255); } } return new Uint8Array(o); };
  // الساعة ما ترجع لورة: نتذكر أبعد تاريخ شفناه
  const today = () => { const d = new Date(), t = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(), l = Math.max(t, +get('bayti-day') || 0); if (l > +get('bayti-day')) set('bayti-day', l); return l; };
  // الرمز: 6 أرقام للتاريخ (000000 = دائم)، ورقم الجهاز، وبعدهم التوقيع
  async function read(code) {
    const c = String(code).slice(0, 2000).toUpperCase().replace(/[٠-٩]/g, z => '٠١٢٣٤٥٦٧٨٩'.indexOf(z)).replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), own = c.length === 117 ? c.slice(6, 14) : '', sig = (own || c.length === 109) && un32(c.slice(-103)); if (!sig) return c.length === 8 ? 'dev' : c.length === 24 ? 'pw' : c.length > 60 ? 'cut' : 'bad'; if (own && own !== dev) { to = own.slice(0, 4) + '-' + own.slice(4); return 'other'; }
    const day = c.slice(0, 6), k = await crypto.subtle.importKey('jwk', PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, sig.slice(0, 64), new TextEncoder().encode('kharita|' + dev + '|' + day))) return 'bad';
    if (day !== '000000' && today() > 20000000 + +day) return 'old'; exp = day; paid = true; set('bayti-code', c); cb(); return 'ok';
  }
  K.enter = c => read(c).catch(() => 'bad'); K.free = () => QUFL_ON && !(paid && (exp === '000000' || today() <= 20000000 + +exp));
  K.till = () => exp === '000000' ? 'دائمة' : 'لحد ' + +exp.slice(4) + '/' + +exp.slice(2, 4) + '/20' + exp.slice(0, 2);
  if (get('bayti-code')) K.enter(get('bayti-code')); return Object.freeze(K);
})();
