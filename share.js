// The share buttons of the chart pages (site.share_button) and the show pages
// (site.show_share), and the press page's copy button. Our own script: no third party.
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a);
              a.select(); document.execCommand('copy'); a.remove(); }
}
function sayDone(b) {
  var s = b.nextElementSibling; s.textContent = b.dataset.done;
  clearTimeout(b._t); b._t = setTimeout(function () { s.textContent = ''; }, 2000);
}
document.querySelectorAll('.copy-btn').forEach(function (b) {
  b.addEventListener('click', async function () {
    await copyText(document.getElementById(b.dataset.copy).textContent.trim());
    sayDone(b);
  });
});
document.querySelectorAll('.share-btn:not(.show)').forEach(function (b) {
  b.addEventListener('click', async function () {
    var c = document.querySelector('link[rel=canonical]');
    var u = c ? c.href : location.href.split('#')[0], t = document.title;
    if (navigator.share) { try { await navigator.share({title: t, url: u}); } catch (e) {} return; }
    await copyText(u);
    sayDone(b);
  });
});
// A show page: the phone's share menu, with the card if it is here by the tap;
// without a menu, or if it refuses, our own small one.
async function cardFile(b) {
  try {
    var r = await fetch(b.dataset.image);
    if (!r.ok) return null;
    var f = new File([await r.blob()], b.dataset.file, {type: 'image/jpeg'});
    return navigator.canShare({files: [f]}) ? f : null;
  } catch (e) { return null; }
}
document.querySelectorAll('.share-btn.show').forEach(function (b) {
  var menu = document.getElementById('share-menu'), busy = false, card = null;
  function toggle(open) { menu.hidden = !open; b.setAttribute('aria-expanded', String(open)); }
  // The card loads when the button comes on screen: the tap never waits for it.
  if (b.dataset.image && navigator.share && navigator.canShare && window.IntersectionObserver) {
    var seen = new IntersectionObserver(async function (all) {
      if (!all.some(function (x) { return x.isIntersecting; })) return;
      seen.disconnect();
      card = await cardFile(b);
    });
    seen.observe(b);
  }
  b.addEventListener('click', async function () {
    if (!navigator.share) { toggle(menu.hidden); return; }
    if (busy) return;
    busy = true;
    var text = b.dataset.text, url = b.dataset.url;
    var tries = [{title: text, text: text, url: url}];
    if (card) tries.unshift({files: [card], text: text + '\n' + url});
    for (var i = 0; i < tries.length; i++) {
      try { await navigator.share(tries[i]); break; }
      catch (e) {
        if (e.name === 'AbortError') break;              // closed by the visitor
        if (i === tries.length - 1) toggle(true);
      }
    }
    busy = false;
  });
  menu.querySelector('.share-copy').addEventListener('click', async function () {
    await copyText(b.dataset.url);
    sayDone(this);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { toggle(false); b.focus(); }
  });
});
