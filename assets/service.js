// A service page: the next dates for its kind of work, worked out from today.
(function () {
  var D = window.SarathiDates, box = document.querySelector('.svc-dates'); if (!D || !box) return;
  var cat = box.dataset.cat, rows = D.build().filter(function (e) { return e.cat === cat; }).slice(0, 4);
  box.querySelector('.sd-list').innerHTML = rows.length ? rows.map(D.row).join('') : '<p class="res-empty">No dates to show yet.</p>';
})();
