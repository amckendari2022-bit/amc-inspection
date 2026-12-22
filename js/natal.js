// ============================================================
// natal.js — Efek salju + lampu kelap-kelip (dekorasi musiman)
// Aktif otomatis 15 Des - 5 Jan. Matikan manual: NATAL_AKTIF = false
// ============================================================
(function () {
  var NATAL_AKTIF = true;

  var now = new Date();
  var bln = now.getMonth();
  var tgl = now.getDate();
  var dalamPeriode = (bln === 11 && tgl >= 15) || (bln === 0 && tgl <= 5);
  if (!NATAL_AKTIF || !dalamPeriode) return;

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // ── CSS ──────────────────────────────────────────────────
  var css =
    "#natalSnow{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:90;}" +
    "#natalLights{position:fixed;top:0;left:0;width:100%;height:18px;pointer-events:none;z-index:101;" +
    "display:flex;justify-content:space-around;align-items:flex-start;}" +
    "#natalLights::before{content:'';position:absolute;top:2px;left:0;right:0;height:1px;background:rgba(255,255,255,0.22);}" +
    ".natal-bulb{position:relative;width:6px;height:9px;margin-top:3px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;" +
    "animation:natalTwinkle 2.4s ease-in-out infinite;}" +
    ".natal-bulb.low{margin-top:7px;}" +
    "@keyframes natalTwinkle{" +
    "0%,100%{opacity:0.35;box-shadow:0 0 2px currentColor;}" +
    "50%{opacity:1;box-shadow:0 0 9px 2px currentColor;}}";

  var styleEl = document.createElement("style");
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // ── LAMPU ────────────────────────────────────────────────
  var lights = document.createElement("div");
  lights.id = "natalLights";
  document.body.appendChild(lights);

  var warna = ["#fbbf24", "#ffffff", "#93c5fd", "#f59e0b", "#fde68a"];

  function buildLights() {
    lights.innerHTML = "";
    var jumlah = Math.max(8, Math.floor(window.innerWidth / 30));
    for (var i = 0; i < jumlah; i++) {
      var b = document.createElement("span");
      var c = warna[i % warna.length];
      b.className = "natal-bulb" + (i % 2 ? " low" : "");
      b.style.background = c;
      b.style.color = c;
      b.style.animationDuration = (1.8 + Math.random() * 1.6).toFixed(2) + "s";
      b.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
      lights.appendChild(b);
    }
  }
  buildLights();

  // ── SALJU ────────────────────────────────────────────────
  var canvas = document.createElement("canvas");
  canvas.id = "natalSnow";
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var W = 0, H = 0, flakes = [];

  function buatFlake(awal) {
    return {
      x: Math.random() * W,
      y: awal ? Math.random() * H : -10,
      r: 0.8 + Math.random() * 1.8,
      v: 0.4 + Math.random() * 1.0,
      fase: Math.random() * Math.PI * 2,
      a: 0.5 + Math.random() * 0.4
    };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var jumlah = Math.min(70, Math.floor((W * H) / 18000));
    flakes = [];
    for (var i = 0; i < jumlah; i++) flakes.push(buatFlake(true));
  }
  resize();

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      buildLights();
    }, 200);
  });

  var terakhir = 0;
  var jalan = true;

  function frame(t) {
    if (!jalan) return;
    requestAnimationFrame(frame);
    if (t - terakhir < 33) return; // ±30 fps, hemat baterai
    terakhir = t;

    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v;
      f.fase += 0.012;
      f.x += Math.sin(f.fase) * 0.4;
      if (f.y > H + 5) flakes[i] = buatFlake(false);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
      ctx.fill();
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      jalan = false;
    } else if (!jalan) {
      jalan = true;
      requestAnimationFrame(frame);
    }
  });

  requestAnimationFrame(frame);
})();
