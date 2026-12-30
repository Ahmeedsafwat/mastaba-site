// The podcast directory (/podcast/): search, filters and sorting over the list
// that is already in the page. Nothing is fetched, and nothing is third-party.
(function () {
  var box = document.querySelector('.dir-tools'), list = document.querySelector('.dir-list');
  if (!box || !list) return;
  var rows = [].slice.call(list.children), q = box.querySelector('[name=q]'), c = box.querySelector('[name=country]'),
      now = box.querySelector('[name=now]'), sort = box.querySelector('[name=sort]'),
      none = document.querySelector('.dir-none'), count = document.querySelector('.dir-count');
  // the same letters whichever way they were typed (networks.fold in the build)
  function fold(s) {
    return s.normalize('NFC').replace(/[\u064b-\u0670\u0640\u200c-\u200f]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase()
      .replace(/\s+/g, ' ').trim();
  }
  var keys = rows.map(function (r) { return fold(r.querySelector('.who a').textContent + ' ' +
                                                (r.querySelector('.sec') || {textContent: ''}).textContent); });
  function num(r, k) { return +r.getAttribute('data-' + k); }
  function apply() {
    var words = fold(q.value).split(' '), shown = 0;
    rows.forEach(function (r, i) {
      var ok = words.every(function (w) { return keys[i].indexOf(w) >= 0; }) &&
               (!c.value || r.getAttribute('data-c') === c.value) && (!now.checked || r.hasAttribute('data-now'));
      r.hidden = !ok; shown += ok ? 1 : 0;
    });
    none.hidden = shown > 0;
    count.textContent = count.getAttribute('data-t').replace('#', document.documentElement.lang === 'ar' ?
      String(shown).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : shown);
  }
  function order() {
    var by = sort.value;
    rows.slice().sort(function (a, b) {
      var d = by === 'peak' ? num(a, 'p') - num(b, 'p') || num(b, 'w') - num(a, 'w')
            : by === 'weeks' ? num(b, 'w') - num(a, 'w') || num(a, 'p') - num(b, 'p') : 0;
      return d || num(a, 'n') - num(b, 'n');
    }).forEach(function (r) { list.appendChild(r); });
  }
  box.addEventListener('submit', function (e) { e.preventDefault(); });
  q.addEventListener('input', apply);
  [c, now].forEach(function (x) { x.addEventListener('change', apply); });
  sort.addEventListener('change', order);
  box.hidden = false; order(); apply();
})();
