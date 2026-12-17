// Upcoming statutory dates and service search.
(function () {
  var desk = document.getElementById('deskList');
  if (desk && window.SarathiDates) {
    var events = window.SarathiDates.build().slice(0, 3);
    desk.replaceChildren();
    events.forEach(function (event) {
      var row = document.createElement('div');
      var date = document.createElement('span');
      var day = document.createElement('strong');
      day.textContent = event.date.slice(0, 2);
      date.append(day, event.date.slice(3, 6));
      date.setAttribute('aria-label', event.date);
      var title = document.createElement('div');
      var category = document.createElement('small');
      category.textContent = event.cat + ' · ' + window.SarathiDates.when(event.left);
      title.append(category, event.title);
      row.append(date, title);
      desk.append(row);
    });
  }

  // search over the service list the page carries
  var idx; try { idx = JSON.parse(document.getElementById('svcIndex').textContent); } catch (x) { idx = null; }
  var q = document.getElementById('svcq'), hits = document.getElementById('svcHits'); if (!q || !hits || !idx) return;
  var status = document.getElementById('searchStatus');
  function closeResults() {
    hits.hidden = true;
    status.textContent = '';
  }
  function run() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { closeResults(); hits.innerHTML = ''; return; }
    var out = idx.filter(function (r) { return words.every(function (w) { return (r[0].toLowerCase() + ' ' + r[2].toLowerCase() + ' ' + r[3]).indexOf(w) > -1; }); }).slice(0, 7);
    hits.innerHTML = out.length ? out.map(function (r) { return '<li><a href="/sarathi-preview/services/' + r[4] + '/">' + r[0] + '<small>' + r[2] + '</small></a></li>'; }).join('')
      : '<li class="none">No matches. <a href="/sarathi-preview/find/">Try the service finder</a>.</li>';
    status.textContent = out.length ? out.length + ' suggestions available' : 'No matching services';
    hits.hidden = false;
  }
  q.addEventListener('input', run);
  q.form.addEventListener('submit', function (event) {
    event.preventDefault();
    var query = q.value.trim();
    location.href = '/sarathi-preview/services/' + (query ? '#q=' + encodeURIComponent(query) : '');
  });
  q.form.addEventListener('keydown', function (event) {
    if (hits.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeResults();
      q.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    var choices = [q].concat(Array.from(hits.querySelectorAll('a')));
    var index = choices.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    var step = event.key === 'ArrowDown' ? 1 : -1;
    choices[(index + step + choices.length) % choices.length].focus();
  });
  q.form.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !q.form.contains(event.relatedTarget)) closeResults();
  });
  document.addEventListener('click', function (event) {
    if (!q.form.contains(event.target)) closeResults();
  });
})();
