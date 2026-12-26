// «مناجاة وخواطر» بقلم الشيخ: نصها في SITE.khatir (data.js)، وتُعرض صفحة مزخرفة، وتُرسل صورة مرسومة من النص نفسه
(function () {
  const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const BY = "بقلم الشيخ علاء المطوري";
  // زاوية نباتية ولوحة العنوان: رسم واحد للصفحة وللصورة
  const leaf = (x, y, r, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C5-9 16-13 28-9C21 3 10 7 0 0ZM3-1C10-4 16-6 23-7" fill="url(#g)" stroke="#a87a25" stroke-width=".8"/>`;
  const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#a87a25" stroke-width=".8">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0C-9-6-8-17 0-20C8-17 9-6 0 0Z" fill="#fffaf0"/>`).join("")}<circle r="4" fill="#d3a64a"/></g>`;
  const COR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="520" height="520"><defs><linearGradient id="g"><stop stop-color="#b98a2f"/><stop offset="1" stop-color="#e9c876"/></linearGradient><radialGradient id="w" cx="0" cy="0" r="1"><stop stop-color="#1f7360" stop-opacity=".85"/><stop offset=".45" stop-color="#4c9a86" stop-opacity=".45"/><stop offset="1" stop-color="#4c9a86" stop-opacity="0"/></radialGradient></defs><path d="M0 0H190C120 20 30 60 0 200Z" fill="url(#w)"/><g fill="none" stroke="#b98a2f" stroke-width="2.6" stroke-linecap="round"><path d="M10 250C6 170 34 118 78 84S172 30 250 12"/><path d="M34 140C54 150 66 142 70 126M112 62C116 86 132 92 146 82M10 250C22 262 34 250 26 240S10 240 14 226" stroke-width="1.8"/></g>${leaf(16, 190, -20)}${leaf(17, 178, -100, .9)}${leaf(36, 134, -120)}${leaf(70, 128, 10, .8)}${leaf(92, 74, -80)}${leaf(146, 84, 20, .8)}${leaf(130, 53, 25, .9)}${leaf(160, 40, -65)}${leaf(196, 27, 20, .9)}${leaf(224, 18, -40, .8)}${rose(54, 104, 1.05)}${rose(116, 58, .9)}${rose(185, 31, .75)}</svg>`;
  const LOH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 170" width="1040" height="340"><defs><radialGradient id="v" cy=".35"><stop stop-color="#1c6a55"/><stop offset="1" stop-color="#0c4033"/></radialGradient></defs>${[["#c99a3c", 0], ["#fbf3df", 4], ["url(#v)", 7]].map(([f, k]) => `<path transform="translate(${k} ${k * .9}) scale(${1 - k / 260} ${1 - k * 1.8 / 170})" d="M0 85C38 80 48 62 60 44C74 26 96 30 122 24C176 14 226 22 260 0C294 22 344 14 398 24C424 30 446 26 460 44C472 62 482 80 520 85C482 90 472 108 460 126C446 144 424 140 398 146C344 156 294 148 260 170C226 148 176 156 122 146C96 140 74 144 60 126C48 108 38 90 0 85Z" fill="${f}"/>`).join("")}</svg>`;
  const L = () => SITE.khatir || [], has = (h) => L().find((x) => "kh-" + x.id === h);
  const list = (A) => A.length ? `<h3>مناجاة وخواطر</h3>` + A.map((x) => `<a class="khC" href="#kh-${x.id}"><b>${esc(x.title)}</b><span>${esc(x.p[0])}</span><em>اقرأها كاملة</em></a>`).join("") : "";
  const find = (W, norm) => L().filter((x) => { const t = norm(x.title + " " + x.p.join(" ") + " مناجاة خواطر " + BY); return W.every((w) => t.includes(w)); });
  let cur = null;
  function open(h) {
    cur = has(h);
    $("#khP").innerHTML = COR.repeat(4) + `<div class="lo">${LOH}<h2>${esc(cur.title)}</h2></div>${cur.p.map((t) => `<p>${esc(t)}</p>`).join("")}<p class="by">${BY}</p>`;
  }
  const img = (s) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = "data:image/svg+xml," + encodeURIComponent(s); });
  async function draw(x) {
    const W = 1080, c = document.createElement("canvas"), g = c.getContext("2d"), F = "700 47px Amiri, serif", lh = 84;
    await Promise.all([document.fonts.load(F, "ا"), document.fonts.load("700 80px Amiri", "ا")]);
    g.font = F; const P = x.p.map((t) => { const A = []; let l = ""; for (const k of t.split(" ")) { const n = l ? l + " " + k : k; if (g.measureText(n).width > 850 && l) { A.push(l); l = k; } else l = n; } A.push(l); return A; });
    const H = 370 + P.reduce((a, l) => a + l.length * lh + 30, 0) + 270; c.width = W; c.height = H;
    const b = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, H * .7); b.addColorStop(0, "#fffdf6"); b.addColorStop(1, "#f3e8cb"); g.fillStyle = b; g.fillRect(0, 0, W, H);
    const [K, O] = await Promise.all([img(COR), img(LOH)]);
    for (const [X, Y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { g.save(); g.translate(X, Y); g.scale(sx, sy); g.drawImage(K, 0, 0, 370, 370); g.restore(); }
    g.drawImage(O, W / 2 - 340, 70, 680, 222); g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
    let z = 84; do { z -= 2; g.font = `700 ${z}px Amiri, serif`; } while (g.measureText(x.title).width > 500);
    g.fillStyle = "#fff6dc"; g.fillText(x.title, W / 2, 178); g.fillStyle = "#16241f"; g.font = F; let y = 400;
    for (const A of P) { for (const l of A) { g.fillText(l, W / 2, y); y += lh; } y += 30; }
    g.fillStyle = "#0f5442"; g.font = "700 44px Amiri, serif"; g.fillText(BY, W / 2, y + 26); g.fillStyle = "#8a6420"; g.font = "700 32px Amiri, serif"; g.fillText("مكتبة سراج الألباب", W / 2, y + 90);
    return c;
  }
  const done = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => (b.textContent = o), 1600); };
  $("#khS").onclick = async (e) => {
    const b = e.target; b.disabled = true;
    try {
      const c = await draw(cur), f = new File([await new Promise((r) => c.toBlob(r, "image/jpeg", .92))], `siraj-${cur.id}.jpg`, { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: cur.title });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); done(b, "✓ نزلت الصورة"); }
    } catch (x) { if (x.name !== "AbortError") done(b, "تعذّر الإرسال"); }
    b.disabled = false;
  };
  $("#khN").onclick = (e) => navigator.clipboard.writeText(`${cur.title}\n\n${cur.p.join("\n\n")}\n\n${BY}`).then(() => done(e.target, "✓ نُسخ"), () => done(e.target, "تعذّر النسخ"));
  window.MUNAJA = { has, list, find, open, draw, all: L };
})();
