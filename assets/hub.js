/* Gaurav's app hub: 3D tilt, cursor light, magnetic buttons, scroll reveal.
   Plain JavaScript. Every effect is skipped for people who prefer reduced motion,
   and the pointer effects only run on devices with a real mouse. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');
  if (fine && !reduce) root.classList.add('js-fine');

  /* QR-like faces on the cube: three finder squares and some pseudo-random modules */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  d.querySelectorAll('.face').forEach(function (face, n) {
    var r = rnd(n * 977 + 13), html = '';
    for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
      var finder = (x < 3 && y < 3) || (x > 3 && y < 3) || (x < 3 && y > 3);
      var on;
      if (finder) { var lx = x % 4, ly = y % 4; on = !(lx === 1 && ly === 1); }
      else on = r() > 0.5;
      html += '<i' + (on ? ' class="on"' : '') + '></i>';
    }
    face.innerHTML = html;
  });

  /* reveal on scroll */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; el.classList.add('in'); io.unobserve(el);
        if (el.classList.contains('card3d')) setTimeout(function () { el.classList.remove('reveal', 'in'); }, 900);
      });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) { el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms'; io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.remove('reveal'); });
  }

  if (!fine || reduce) return;

  /* pointer state, applied in one animation frame at a time */
  var stage = d.querySelector('.stage3d');
  var px = innerWidth / 2, py = innerHeight / 3;
  var tx = -14, ty = 0, curX = -14, curY = 0, raf = 0;
  function frame() {
    raf = 0;
    root.style.setProperty('--sx', px + 'px');
    root.style.setProperty('--sy', py + 'px');
    curX += (tx - curX) * 0.08; curY += (ty - curY) * 0.08;
    if (stage) { stage.style.setProperty('--tx', curX.toFixed(2) + 'deg'); stage.style.setProperty('--ty', curY.toFixed(2) + 'deg'); }
    if (Math.abs(tx - curX) > 0.05 || Math.abs(ty - curY) > 0.05) raf = requestAnimationFrame(frame);
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('pointermove', function (e) {
    px = e.clientX; py = e.clientY;
    ty = (px / innerWidth - 0.5) * 28;            /* left/right turns the scene */
    tx = -14 + (py / innerHeight - 0.5) * -20;    /* up/down tips it */
    schedule();
  }, { passive: true });

  /* 3D tilt + light on the app cards */
  d.querySelectorAll('.card3d').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('moving');
      card.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('moving');
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  /* magnetic buttons */
  d.querySelectorAll('.magnetic').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      b.style.transform = 'translate(' + (x * 0.18).toFixed(1) + 'px,' + (y * 0.25).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();
