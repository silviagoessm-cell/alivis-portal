(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // atraso em cascata para itens irmãos
  document.querySelectorAll('.cards, .stats, .lines, .team, .shots, .facts').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (el, i) { el.style.setProperty('--d', (i * 0.12) + 's'); });
  });

  // números que contam
  function countUp(el) {
    var txt = el.textContent.trim();
    var m = txt.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduce) return;
    var pre = m[1], end = parseInt(m[2], 10), post = m[3], start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + post;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = pre + '0' + post;
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      var n = en.target.querySelector('[data-count]');
      if (n && !n.dataset.done) { n.dataset.done = 1; countUp(n); }
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  if (reduce) document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });


  // movimento fixo por tipo de parte dos cases: pedido entra da direita,
  // o que fizemos/entregas da esquerda, resultado cresce do centro
  var mvMap = [['O QUE A CLIENTE PEDIU', 'mv-right'], ['O QUE FIZEMOS', 'mv-left'], ['O QUE FOI ENTREGUE', 'mv-left'], ['RESULTADO', 'mv-zoom']];
  var mvIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('mv-in');
      mvIo.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('section.block').forEach(function (sec) {
    var k = sec.querySelector('.kicker');
    if (!k) return;
    var t = k.textContent.trim().toUpperCase();
    for (var i = 0; i < mvMap.length; i++) {
      if (t === mvMap[i][0]) {
        sec.classList.add('mv', mvMap[i][1]);
        if (reduce) sec.classList.add('mv-in'); else mvIo.observe(sec);
        break;
      }
    }
  });

  // barra de progresso, nav e parallax
  var bar = document.querySelector('.progress');
  var nav = document.querySelector('.nav');
  var par = document.querySelectorAll('[data-parallax]');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (nav) nav.classList.toggle('solid', y > window.innerHeight * 0.6);
    if (!reduce) par.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      el.style.transform = 'translateY(' + (r.top * -parseFloat(el.dataset.parallax)) + 'px)';
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
})();
