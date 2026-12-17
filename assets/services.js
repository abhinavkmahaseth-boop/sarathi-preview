// /services/: filter the list as the person types. A group with no match is hidden; the rest stay in place.
(function () {
  var q = document.getElementById('svcFilter'), none = document.getElementById('svcNone'); if (!q) return;
  if (q.form) q.form.addEventListener('submit', function (e) { e.preventDefault(); });   // no inline handler, so the page can run under a strict content policy
  var groups = [].slice.call(document.querySelectorAll('.svc-group'));
  function run() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), any = false;
    groups.forEach(function (g) {
      var hit = 0, head = g.querySelector('h2').textContent.toLowerCase();
      [].forEach.call(g.querySelectorAll('.svc'), function (r) {
        var t = (r.textContent + ' ' + head).toLowerCase(), ok = words.every(function (w) { return t.indexOf(w) > -1; });
        r.hidden = !ok; if (ok) hit++;
      });
      g.hidden = hit === 0; if (hit) any = true;
    });
    none.classList.toggle('hidden', any || !words.length);
  }
  q.addEventListener('input', run);
  function applyLocation() {
    var hash = location.hash.slice(1);
    q.value = new URLSearchParams(hash).get('q') || '';
    run();
    var target = document.getElementById(hash);
    if (target) target.scrollIntoView();
  }
  applyLocation();
  window.addEventListener('hashchange', applyLocation);
})();
