(function () {
  var covers = Array.prototype.slice.call(document.querySelectorAll('section.case-cover[id^="case"]'));
  if (covers.length < 2) return;
  function label(c) {
    var k = c.querySelector('.kicker'); var t = k ? k.textContent.split('·').pop().trim().toLowerCase() : c.id;
    if (t.indexOf('imobili') > -1) return 'Imobiliária';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // Ordem por link: ?ordem=saude-papelaria-marketing (o que não estiver na lista vai para o fim)
  function slug(c) { return label(c).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var search = new URLSearchParams(location.search), ordem = (search.get('ordem') || '').toLowerCase().split('-').filter(Boolean);
  var groups = covers.map(function (c) {
    var g = document.createElement('div'); g.className = 'case-group'; g.dataset.case = c.id;
    c.parentNode.insertBefore(g, c);
    var n = c, list = [];
    while (n && (n === c || !(n.matches('section.case-cover') || n.matches('.closing') || n.id === 'contato' || n.tagName === 'FOOTER'))) { list.push(n); n = n.nextElementSibling; }
    list.forEach(function (x) { g.appendChild(x); });
    return g;
  });
  if (ordem.length) {
    var pos = function (c) { var i = ordem.indexOf(slug(c)); return i < 0 ? 99 : i; };
    var marca = document.createComment('cases'); groups[0].before(marca);
    var pares = covers.map(function (c, i) { return { c: c, g: groups[i], p: pos(c), i: i }; })
      .sort(function (a, b) { return a.p - b.p || a.i - b.i; });
    covers = pares.map(function (x) { return x.c; }); groups = pares.map(function (x) { return x.g; });
    groups.forEach(function (g) { marca.before(g); });
    marca.remove();
    covers.forEach(function (c, i) {
      var n = '0' + (i + 1), k = c.querySelector('.kicker'), num = c.querySelector('.case-num');
      c.id = 'case' + (i + 1); groups[i].dataset.case = c.id;
      if (k) k.textContent = k.textContent.replace(/CASE \d+/, 'CASE ' + n);
      if (num) num.textContent = n;
    });
    // mantém a ordem ao trocar de versão
    document.querySelectorAll('a[href="index.html"],a[href="marketing.html"]').forEach(function (a) {
      a.href = a.getAttribute('href') + '?ordem=' + encodeURIComponent(ordem.join('-'));
    });
  }
  var picker = document.createElement('section'); picker.className = 'case-picker';
  picker.innerHTML = '<div class="wrap"><p class="kicker">MAIS CASES</p><p class="cp-txt">Para ver mais cases, clique numa tag abaixo.</p><div class="cp-tags"></div></div>';
  groups[groups.length - 1].after(picker);
  var tags = picker.querySelector('.cp-tags');
  var btns = covers.map(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-tag';
    b.innerHTML = '<span class="cp-n">0' + (i + 1) + '</span>' + label(c);
    b.addEventListener('click', function () { show(i, true); });
    tags.appendChild(b); return b;
  });
  function show(i, scroll) {
    groups.forEach(function (g, j) { g.hidden = j !== i; });
    btns.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); });
    groups[i].after(picker);
    if (scroll) groups[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function fromHash() { var i = covers.findIndex(function (c) { return '#' + c.id === location.hash; }); return i; }
  var start = fromHash(); show(start > -1 ? start : 0, false);
  window.addEventListener('hashchange', function () { var i = fromHash(); if (i > -1) show(i, true); });
})();
