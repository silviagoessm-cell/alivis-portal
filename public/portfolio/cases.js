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
  // Modo da Silvia: so aparece no aparelho em que ela abriu /adm uma vez
  var adm = false; try { adm = localStorage.getItem('portfolio-adm') === '1'; } catch (e) {}
  if (adm) {
    var box = document.createElement('div'); box.className = 'cp-adm';
    box.innerHTML = '<p><b>Só você vê esta parte.</b> Toque na estrela do case que deve abrir primeiro.</p><div class="cp-stars"></div><button type="button" class="cp-copy">Copiar link para enviar</button><button type="button" class="cp-sair">Esconder neste aparelho</button>';
    var slugs = covers.map(slug);
    var limpo = function (o) { return location.href.split(/[?#]/)[0] + '?ordem=' + o.join('-'); };
    covers.forEach(function (c, i) {
      var e = document.createElement('button'); e.type = 'button'; e.className = 'cp-star' + (i ? '' : ' on');
      e.setAttribute('aria-pressed', !i); e.textContent = (i ? '☆ ' : '★ ') + label(c);
      e.addEventListener('click', function () {
        if (!i) return;
        try { sessionStorage.setItem('portfolio-volta', '1'); } catch (x) {}
        location.replace(limpo([slugs[i]].concat(slugs.filter(function (_, j) { return j !== i; }))));
      });
      box.querySelector('.cp-stars').appendChild(e);
    });
    var copy = box.querySelector('.cp-copy');
    copy.addEventListener('click', function () {
      var u = limpo(slugs), manual = function () { window.prompt('Copie o link:', u); };
      if (!navigator.clipboard) return manual();
      navigator.clipboard.writeText(u).then(function () { copy.textContent = 'Link copiado!'; setTimeout(function () { copy.textContent = 'Copiar link para enviar'; }, 2500); }, manual);
    });
    box.querySelector('.cp-sair').addEventListener('click', function () { localStorage.removeItem('portfolio-adm'); box.remove(); });
    picker.querySelector('.wrap').appendChild(box);
    window.addEventListener('load', function () {
      try { if (!sessionStorage.getItem('portfolio-volta')) return; sessionStorage.removeItem('portfolio-volta'); } catch (x) { return; }
      setTimeout(function () { box.scrollIntoView({ behavior: 'instant', block: 'center' }); }, 60);
    });
  }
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
