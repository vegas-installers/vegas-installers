// Our work grid: dropdown filters (no wires showing by default), real reviews beside the photos, tap to enlarge.
(function () {
  var root = document.getElementById('portfolio');
  if (!root || !window.VI_WORK) return;
  var limit = +root.dataset.limit || 0, showAll = !limit;
  var grid = root.querySelector('.pf-grid'), more = root.querySelector('.pf-more');
  var sel = { wires: root.querySelector('[name=wires]'), where: root.querySelector('[name=where]'), tv: root.querySelector('[name=tv]'), wall: root.querySelector('[name=wall]') };

  function card(j) {
    var f = document.createElement('figure');
    f.className = 'pf-card';
    var img = document.createElement('img');
    img.src = j.img; img.alt = j.alt; img.loading = 'lazy';
    img.addEventListener('click', function () { open(j); });
    f.appendChild(img);
    var cap = document.createElement('figcaption');
    if (j.review) {
      var q = j.review.length > 170 ? j.review.slice(0, j.review.lastIndexOf(' ', 165)) + '…' : j.review;
      cap.innerHTML = '<span class="stars">★★★★★</span><q></q><cite></cite>';
      cap.querySelector('q').textContent = q.replace(/^[…\s]+/, '');
      cap.querySelector('cite').textContent = j.name;
    } else {
      cap.className = 'plain';
      cap.textContent = j.alt;
    }
    f.appendChild(cap);
    return f;
  }

  function render() {
    var list = VI_WORK.filter(function (j) {
      return (sel.wires.value === 'all' || j.wires === sel.wires.value) &&
             (sel.where.value === 'all' || j.where === sel.where.value) &&
             (sel.tv.value === 'all' || j.tv === sel.tv.value) &&
             (sel.wall.value === 'all' || j.wall === sel.wall.value);
    });
    grid.innerHTML = '';
    var shown = showAll ? list : list.slice(0, limit);
    shown.forEach(function (j) { grid.appendChild(card(j)); });
    if (!list.length) grid.innerHTML = '<p class="pf-empty">More photos of this kind are on the way. Call or text and we\'ll show you examples.</p>';
    more.hidden = showAll || list.length <= limit;
  }

  // A filter choice appears only once at least one job carries it.
  Object.keys(sel).forEach(function (k) {
    Array.prototype.slice.call(sel[k].options).forEach(function (o) {
      if (o.value !== 'all' && !VI_WORK.some(function (j) { return j[k] === o.value; })) sel[k].removeChild(o);
    });
    sel[k].addEventListener('change', render);
  });
  more.addEventListener('click', function () { showAll = true; render(); });

  var box = document.createElement('div');
  box.className = 'pf-box'; box.hidden = true;
  box.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt=""><p></p>';
  document.body.appendChild(box);
  function open(j) {
    box.querySelector('img').src = j.img; box.querySelector('img').alt = j.alt;
    box.querySelector('p').textContent = j.review ? '“' + j.review.replace(/^[…\s]+/, '') + '” ' + j.name : j.alt;
    box.hidden = false;
  }
  box.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') box.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.hidden = true; });

  render();
})();
