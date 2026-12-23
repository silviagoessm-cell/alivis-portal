(function () {
  var box = document.querySelector('.beliefs-marquee');
  if (!box) return;
  var track = box.querySelector('.bl-track');
  var first = track.querySelector('.bl-set');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.classList.add('js');
  if (reduce) return;
  // cópias suficientes para dar a volta dos dois lados, inclusive em tela larga
  while (track.children.length < 4) {
    var c = first.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
  }
  var speed = 28, pos = null, last = null, pausedUntil = 0, hover = false, down = false, dragX = null;
  function size() { return first.offsetWidth; }
  function pause(ms) { pausedUntil = Math.max(pausedUntil, performance.now() + ms); pos = null; }
  function wrap(x) { var h = size(); if (x < h * 0.5) return x + h; if (x > h * 1.5) return x - h; return x; }

  box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
  box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; pause(600); } });

  // mouse: clicar e arrastar
  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault(); down = true; dragX = e.clientX; box.classList.add('drag');
  });
  window.addEventListener('pointermove', function (e) {
    if (dragX === null) return;
    box.scrollLeft = wrap(box.scrollLeft - (e.clientX - dragX)); dragX = e.clientX;
  });
  function drop() { if (dragX === null) return; dragX = null; down = false; box.classList.remove('drag'); pause(1500); }
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  window.addEventListener('blur', drop);

  // dedo: a rolagem é do próprio celular
  box.addEventListener('touchstart', function () { down = true; pause(4000); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { box.addEventListener(n, function () { down = false; pause(4000); }, { passive: true }); });
  box.addEventListener('wheel', function () { pause(4000); }, { passive: true });
  box.addEventListener('scroll', function () {
    var x = box.scrollLeft, w = wrap(x);
    if (w !== x) { box.scrollLeft = w; pos = null; }
  }, { passive: true });

  box.scrollLeft = size();
  function tick(t) {
    var dt = last ? Math.min(t - last, 100) : 0; last = t;
    if (!hover && !down && t > pausedUntil) {
      if (pos === null) pos = box.scrollLeft;
      pos = wrap(pos - speed * dt / 1000);
      box.scrollLeft = pos;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
