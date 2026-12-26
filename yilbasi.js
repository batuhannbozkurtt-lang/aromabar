/* AROMABAR yılbaşı teması: kar, ışıklar, kardan adam, logoda Noel şapkası */
(function () {
  var BITIS = new Date('2027-01-08T00:00:00'); // bu tarihten sonra tema kendiliğinden kapanır
  var KATMAN = -1;                              // animasyon görünmezse 5 yapın
  var LOGO = 'img[alt="AROMABAR Logo"]';
  if (new Date() > BITIS) return;

  var css = document.createElement('style');
  css.textContent =
    '#yb-kar{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + KATMAN + '}' +
    '#yb-adam{position:fixed;left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));width:clamp(70px,14vw,140px);pointer-events:none;z-index:9999}' +
    '#yb-adam .kol{transform-origin:88px 100px;animation:yb-salla 1.4s ease-in-out infinite alternate}' +
    '@keyframes yb-salla{to{transform:rotate(-18deg)}}' +
    '.yb-logo{position:relative;display:inline-block;line-height:0}' +
    '.yb-sapka{position:absolute;top:-30%;left:-14%;width:66%;transform:rotate(-18deg);pointer-events:none;z-index:2}' +
    '@media(prefers-reduced-motion:reduce){#yb-adam .kol{animation:none}}';
  document.head.appendChild(css);

  var SAPKA = '<svg class="yb-sapka" viewBox="0 0 100 80" aria-hidden="true">' +
    '<path d="M14 62C20 26 46 4 70 12c14 5 20 18 20 32L74 34l6 28z" fill="#d3121f"/>' +
    '<rect x="8" y="56" width="80" height="18" rx="9" fill="#fff"/>' +
    '<circle cx="90" cy="47" r="10" fill="#fff"/></svg>';

  var ADAM = '<svg id="yb-adam" viewBox="0 0 130 180" aria-hidden="true">' +
    '<ellipse cx="65" cy="172" rx="52" ry="7" fill="#000" opacity=".18"/>' +
    '<g fill="#fff" stroke="#cfdde8" stroke-width="2"><circle cx="65" cy="135" r="38"/><circle cx="65" cy="90" r="29"/><circle cx="65" cy="49" r="22"/></g>' +
    '<g stroke="#6b4226" stroke-width="4" stroke-linecap="round" fill="none"><path d="M40 92L14 76m8 5l-10 3"/><path class="kol" d="M88 100l28-22m-8 6l12 2"/></g>' +
    '<path d="M44 66q21 11 43 0l-2 9q-19 9-39 0zM78 72l9 27-11 3-6-27z" fill="#d3121f"/>' +
    '<g fill="#222"><circle cx="57" cy="43" r="3"/><circle cx="73" cy="43" r="3"/><circle cx="65" cy="88" r="3"/><circle cx="65" cy="101" r="3"/><circle cx="65" cy="128" r="3"/></g>' +
    '<path d="M65 49l22 5-22 4z" fill="#f28c28"/><path d="M54 59q11 8 22 0" stroke="#222" stroke-width="2" fill="none"/>' +
    '<path d="M45 31h40v-5H78V6H52v20h-7z" fill="#1E3325"/><rect x="52" y="19" width="26" height="6" fill="#c9a24a"/></svg>';

  function basla() {
    var c = document.createElement('canvas');
    c.id = 'yb-kar';
    document.body.appendChild(c);
    document.body.insertAdjacentHTML('beforeend', ADAM);

    document.querySelectorAll(LOGO).forEach(function (img) {
      var kutu = document.createElement('span');
      kutu.className = 'yb-logo';
      img.parentNode.insertBefore(kutu, img);
      kutu.appendChild(img);
      kutu.insertAdjacentHTML('beforeend', SAPKA);
    });

    var x = c.getContext('2d'), W, H;
    function boyutla() { W = c.width = innerWidth; H = c.height = innerHeight; }
    boyutla();
    addEventListener('resize', boyutla);

    var karlar = [];
    for (var i = 0; i < (innerWidth < 600 ? 60 : 130); i++)
      karlar.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, f: Math.random() * 6 });
    var renkler = ['#e63946', '#f4c542', '#2a9d8f', '#4ea8de'];
    var sabit = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function ciz(t) {
      x.clearRect(0, 0, W, H);
      // üstte yanıp sönen ışık zinciri
      x.strokeStyle = '#3b5545';
      x.beginPath();
      for (var a = 0; a < W; a += 60) { x.moveTo(a, 4); x.quadraticCurveTo(a + 30, 30, a + 60, 4); }
      x.stroke();
      for (var j = 0; j * 30 < W; j++) {
        x.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t / 500 + j));
        x.fillStyle = renkler[j % 4];
        x.beginPath(); x.arc(j * 30 + 15, j % 2 ? 12 : 21, 4.5, 0, 7); x.fill();
      }
      // kar: açık zeminde de seçilsin diye hafif mavi
      x.globalAlpha = 0.85;
      x.fillStyle = '#cfe6ff';
      karlar.forEach(function (k) {
        k.y += k.r * 0.35;
        k.x += Math.sin(t / 900 + k.f) * 0.4;
        if (k.y > H) { k.y = -5; k.x = Math.random() * W; }
        x.beginPath(); x.arc(k.x, k.y, k.r, 0, 7); x.fill();
      });
      x.globalAlpha = 1;
      if (!sabit) requestAnimationFrame(ciz);
    }
    requestAnimationFrame(ciz);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
  else basla();
})();
