// /deadlines/: the due-date list with a filter by kind.
(function () {
  var all = window.SarathiDates.build(), box = document.getElementById('cal'), cur = 'all';
  var cls = function (c) { return c.replace(/\s.*/, ''); };
  function render() {
    var list = all.filter(function (e) { return cur === 'all' || e.cat === cur; }), m = '', h = '';
    list.forEach(function (e) {
      if (e.month !== m) { m = e.month; h += '<div class="cal-month">' + m + '</div>'; }
      h += '<div class="cal-row"><div class="d">' + e.date.slice(0, 2) + ' ' + e.date.slice(3, 6) + '<small>' + (e.left === 0 ? 'Today' : e.left === 1 ? 'Tomorrow' : 'in ' + e.left + ' days') + '</small></div>'
        + '<div><h3 class="h4">' + e.title + '</h3><p>' + e.who + '</p></div><span class="tag ' + cls(e.cat) + '">' + e.cat + '</span></div>';
    });
    box.innerHTML = h || '<div class="cal-row"><p>Nothing in this list.</p></div>';
  }
  document.getElementById('calFilter').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; cur = b.dataset.v;
    this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render();
  });
  render();
  // the next dates, in the page header (Payroll is left out as on the home page)
  var d = document.getElementById('phDesk'), t = document.getElementById('phToday');
  if (t) t.textContent = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  if (d) d.innerHTML = all.filter(function (e) { return e.cat !== 'Payroll'; }).slice(0, 3).map(window.SarathiDates.row).join('');
})();
