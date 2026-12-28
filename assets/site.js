/* The app filter on the home page. */
document.querySelectorAll('.filter button').forEach(function (b, _, all) {
  b.addEventListener('click', function () {
    all.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    document.querySelectorAll('.cards li').forEach(function (li) { li.hidden = b.dataset.show !== 'all' && li.dataset.kind !== b.dataset.show; });
  });
});
