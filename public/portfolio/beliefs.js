(function () {
  var box = document.querySelector('.beliefs-marquee');
  if (!box) return;
  var track = box.querySelector('.bl-track');
  box.classList.add('js');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var speed = 28, pos = null, last = null, pausedUntil = 0, hover = false, down = false;
  function half() { return track.scrollWidth / 2; }
  function pause(ms) { pausedUntil = Math.max(pausedUntil, performance.now() + ms); pos = null; }
  box.addEventListener('mouseenter', function () { hover = true; });
  box.addEventListener('mouseleave', function () { hover = false; pause(600); });
  box.addEventListener('pointerdown', function () { down = true; pause(4000); });
  box.addEventListener('touchstart', function () { down = true; pause(4000); }, { passive: true });
  ['pointerup', 'touchend', 'touchcancel'].forEach(function (e) { box.addEventListener(e, function () { down = false; pause(4000); }, { passive: true }); });
  box.addEventListener('wheel', function () { pause(4000); }, { passive: true });
  box.addEventListener('scroll', function () {
    var h = half();
    if (box.scrollLeft < 2) { box.scrollLeft += h; pos = null; }
    else if (box.scrollLeft > h * 1.5) { box.scrollLeft -= h; pos = null; }
  }, { passive: true });
  box.scrollLeft = half();
  function tick(t) {
    var dt = last ? Math.min(t - last, 100) : 0; last = t;
    if (!hover && !down && t > pausedUntil) {
      if (pos === null) pos = box.scrollLeft;
      pos -= speed * dt / 1000;
      if (pos < 2) pos += half();
      box.scrollLeft = pos;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
