// التحديث وحده: على الموقع (وداخل تطبيق الأندرويد) sw.js ينزّل النسخة الجديدة كاملة، وهنا نفتحها.
// BUILD يكتبه site.js وقت النشر. فارغ = الرابط الخاص أو المعاينة، فما يشتغل شي.
(function () {
  var BUILD = '70dd0eefc7';
  if (!BUILD || !('serviceWorker' in navigator)) return;
  window.BAYTI_SITE = BUILD;
  var N = navigator.serviceWorker, hid = function (i) { return document.getElementById(i).hidden; }, timer = 0;
  // ما نقطع شغل المستخدم: نفتح الجديدة بس وهو بالصفحة الرئيسية
  function open() { clearInterval(timer); timer = setInterval(function () { if (!hid('s-home') && hid('shade')) { clearInterval(timer); location.reload(); } }, 700); }
  function newer() { return caches.keys().then(function (k) { k = k.filter(function (n) { return n.indexOf('kharita-') === 0; }); return k.length > 0 && k.indexOf('kharita-' + BUILD) < 0; }); }
  function look() { newer().then(function (y) { if (y) open(); }, function () {}); }
  // الذاكرة القديمة تنمسح بعد هالإشارة بلحظات، فنعيد النظر
  N.addEventListener('controllerchange', function () { look(); setTimeout(look, 2500); setTimeout(look, 9000); });
  var reg = N.register('sw.js', { updateViaCache: 'none' }); reg.then(look, function () {});
  document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.then(function (r) { look(); return r.update(); }).catch(function () {}); });
  window.baytiUpdate = function () {
    return N.getRegistration().then(function (r) { return r || N.register('sw.js', { updateViaCache: 'none' }); }).then(function (r) { return r.update().then(function () {
      var w = r.installing || r.waiting; if (!w) return;
      return new Promise(function (ok, no) { var f = function () { if (w.state === 'activated') ok(); if (w.state === 'redundant') no(); }; w.addEventListener('statechange', f); f(); });
    }); }).then(newer).then(function (y) { if (y) open(); return y ? 'new' : 'same'; }).catch(function () { return 'off'; });
  };
})();
