(function () {
  const form = document.getElementById('businessCheck');
  const calculate = window.businessChecks[form.dataset.check];
  const title = document.getElementById('resultHeading');
  const list = document.getElementById('checkActions');
  const save = document.getElementById('saveCheck');

  function clearResult() {
    title.textContent = 'Complete the questions to see your checklist.';
    list.replaceChildren();
    save.hidden = true;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = calculate(Object.fromEntries(new FormData(form)));
    title.textContent = result.title;
    list.replaceChildren();
    for (const action of result.actions) {
      const item = document.createElement('li');
      item.textContent = action;
      list.append(item);
    }
    save.hidden = false;
    title.focus();
  });

  save.addEventListener('click', () => {
    const lines = [document.title, title.textContent, ''];
    for (const item of list.children) lines.push('[ ] ' + item.textContent);
    lines.push('', 'Initial review only. Confirm exceptions and current requirements before acting.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    link.download = 'Sarathi-' + form.dataset.check + '.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  form.addEventListener('input', clearResult);
  form.addEventListener('reset', clearResult);
  clearResult();
  form.hidden = false;
})();
