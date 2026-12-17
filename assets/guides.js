// /guides/: the document checklists, with copy.
(function () {
  var data = {}, sel = document.getElementById('ckSel'), box = document.getElementById('ckBox'), ttl = document.getElementById('ckTitle');
  try { data = JSON.parse(document.getElementById('ckData').textContent); } catch (e) { return; }
  Object.keys(data).forEach(function (k) { sel.add(new Option(data[k].title, k)); });
  function render() {
    var c = data[sel.value]; ttl.textContent = c.title;
    box.innerHTML = c.items.map(function (t, i) { return '<label><input type="checkbox" data-i="' + i + '"><span>' + t + '</span></label>'; }).join('');
  }
  sel.addEventListener('change', render);
  document.getElementById('ckCopy').addEventListener('click', function () {
    var c = data[sel.value], text = c.title + '\n' + c.items.map(function (t) { return '- ' + t; }).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Checklist copied'); }, function () { toast('Could not copy. Select the list and copy it.'); });
  });
  render();
})();
