// Calculators on /tools/. Plain functions, no libraries. All figures are estimates for the stated year (Tax Year 2026-27 / FY 2026-27).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return Math.max(0, parseFloat($(id).value) || 0); };
  var inr = window.inr;
  var inr2 = function (n) { return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var row = function (a, b, cls) { return '<div class="row ' + (cls || '') + '"><span>' + a + '</span><span>' + b + '</span></div>'; };

  // ---- tabs ----
  var tabs = document.querySelectorAll('.tool-tabs [data-tab]');
  function show(name) {
    tabs.forEach(function (b) {
      b.tabIndex = b.dataset.tab === name ? 0 : -1;
      b.setAttribute('aria-selected', String(b.tabIndex === 0));
    });
    document.querySelectorAll('.tool-panel').forEach(function (p) { p.classList.toggle('on', p.id === 't-' + name); });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.tab); }); });
  tabs.forEach(function (tab, index) {
    tab.addEventListener('keydown', function (event) {
      var target;
      switch (event.key) {
        case 'ArrowRight': target = (index + 1) % tabs.length; break;
        case 'ArrowLeft': target = (index + tabs.length - 1) % tabs.length; break;
        case 'Home': target = 0; break;
        case 'End': target = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      show(tabs[target].dataset.tab);
      tabs[target].focus();
    });
  });
  function pressed(group, value) {
    group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === value ? 'true' : 'false'); });
  }
  function seg(id, fn) {
    var g = $(id); g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; pressed(g, b.dataset.v); fn(b.dataset.v); });
    return function () { var b = g.querySelector('[aria-pressed="true"]'); return b ? b.dataset.v : ''; };
  }

  // ---- income tax: new vs old regime ----
  // Surcharge with marginal relief: just above ₹50 lakh, ₹1 crore and ₹2 crore (and ₹5 crore, old regime) the tax plus surcharge may not
  // exceed the tax at that limit plus the income earned above it. baseAt(income) is the tax before surcharge and cess.
  function surcharge(baseAt, income, isNew) {
    var bands = [[5000000, 0.10], [10000000, 0.15], [20000000, 0.25]];
    if (!isNew) bands.push([50000000, 0.37]);          // the new regime stops at 25%
    var rate = 0, start = 0, before = 0;
    bands.forEach(function (b) { if (income > b[0]) { before = rate; rate = b[1]; start = b[0]; } });
    if (!rate) return 0;
    var base = baseAt(income), plain = base * rate;
    var room = baseAt(start) * (1 + before) + (income - start) - base;
    return Math.max(0, Math.min(plain, room));
  }
  function newBase(t) {
    var s = 0;
    if (t > 2400000) s = 300000 + (t - 2400000) * .30; else if (t > 2000000) s = 200000 + (t - 2000000) * .25;
    else if (t > 1600000) s = 120000 + (t - 1600000) * .20; else if (t > 1200000) s = 60000 + (t - 1200000) * .15;
    else if (t > 800000) s = 20000 + (t - 800000) * .10; else if (t > 400000) s = (t - 400000) * .05;
    return t <= 1200000 ? 0 : Math.min(s, t - 1200000);   // rebate to 12 lakh, with marginal relief just above it
  }
  function oldBase(t, age) {
    var s = 0;
    if (age === 'super') { if (t > 1000000) s = 100000 + (t - 1000000) * .30; else if (t > 500000) s = (t - 500000) * .20; }
    else if (age === 'senior') { if (t > 1000000) s = 110000 + (t - 1000000) * .30; else if (t > 500000) s = 10000 + (t - 500000) * .20; else if (t > 300000) s = (t - 300000) * .05; }
    else { if (t > 1000000) s = 112500 + (t - 1000000) * .30; else if (t > 500000) s = 12500 + (t - 500000) * .20; else if (t > 250000) s = (t - 250000) * .05; }
    return t <= 500000 ? 0 : s;                          // the old-regime rebate stops at ₹5 lakh with no marginal relief
  }
  function nearestTen(amount) {
    return Math.round(Math.floor(amount) / 10) * 10;
  }
  function computeRegime(salary, other, deductions, age, isNew) {
    var standard = Math.min(salary, isNew ? 75000 : 50000);
    var taxable = nearestTen(Math.max(0, salary + other - standard - deductions));
    var baseAt = isNew ? newBase : function (income) { return oldBase(income, age); };
    var base = baseAt(taxable);
    var extra = surcharge(baseAt, taxable, isNew);
    var cess = (base + extra) * 0.04;
    return { standard, taxable, base, extra, cess, tax: nearestTen(base + extra + cess) };
  }
  function breakdown(label, result) {
    return row(label + ' regime · tax with cess', inr(result.tax), 'total')
      + row('Standard deduction', inr(result.standard))
      + row('Taxable income', inr(result.taxable))
      + row('Tax after rebate or relief', inr(result.base))
      + row('Surcharge after relief', inr(result.extra))
      + row('Health and education cess', inr(result.cess));
  }
  function runIncome() {
    var salary = num('itGross'), other = num('itOther'), age = $('itAge').value;
    var deductions = num('itDed');
    var verdict = $('itVerdict');
    if (deductions > salary + other - Math.min(salary, 50000)) {
      $('itOut').textContent = 'Old-regime deductions exceed income after the standard deduction.';
      verdict.textContent = '';
      return;
    }
    var current = computeRegime(salary, other, 0, age, true);
    var old = computeRegime(salary, other, deductions, age, false);
    $('itOut').innerHTML = breakdown('New', current) + breakdown('Old', old);
    var difference = Math.abs(current.tax - old.tax);
    verdict.textContent = difference === 0 ? 'Both estimates are equal.'
      : (current.tax < old.tax ? 'New' : 'Old') + ' regime saves an estimated ' + inr(difference) + '.';
  }

  // ---- GST amount ----
  var gMode = 'exclusive', gSupply = 'intra';
  function runGst() {
    var custom = $('gRate').value === 'custom';
    $('customRateField').hidden = !custom;
    var rate = custom ? Number($('customRate').value) : Number($('gRate').value);
    if (custom && (!$('customRate').value || rate < 0 || rate > 100 || $('customRate').validity?.stepMismatch)) {
      $('gOut').textContent = 'Enter a rate from 0 to 100 with up to two decimal places.';
      return;
    }
    // Calculate in paise and allocate any odd paise to the second component.
    var amount = Math.round(num('gAmt') * 100);
    var basisPoints = Math.round(rate * 100);
    var tax = Math.round(amount * basisPoints / (gMode === 'inclusive' ? 10000 + basisPoints : 10000));
    var base = gMode === 'inclusive' ? amount - tax : amount;
    var central = Math.floor(tax / 2);
    var split = row('CGST at ' + rate / 2 + '%', inr2(central / 100))
      + row('SGST / UTGST at ' + rate / 2 + '%', inr2((tax - central) / 100));
    $('gOut').innerHTML = row('Taxable value', inr2(base / 100))
      + (gSupply === 'intra' ? split : row('IGST at ' + rate + '%', inr2(tax / 100)))
      + row('Total GST', inr2(tax / 100))
      + row('Total with GST', inr2((base + tax) / 100), 'total');
  }

  // ---- advance tax ----
  var aScheme = 'regular';
  function runAdvance() {
    var net = Math.max(0, num('aTax') - num('aTds')), paid = num('aPaid'), out = $('aOut');
    var note = function (t) { out.innerHTML = '<p class="muted small" style="padding:12px 0;margin:0">' + t + '</p>'; };
    if ($('aSenior').checked) { note('A resident aged 60 or more with no income from a business or profession does not pay advance tax. Any tax left is paid when the return is filed.'); return; }
    if (net < 10000) { note('No advance tax is due when the tax left after TDS and TCS is under ₹10,000.'); return; }
    var rows = aScheme === 'presumptive' ? [['15 Mar 2027', 100, new Date(2027, 2, 15)]] :
      [['15 Jun 2026', 15, new Date(2026, 5, 15)], ['15 Sep 2026', 45, new Date(2026, 8, 15)], ['15 Dec 2026', 75, new Date(2026, 11, 15)], ['15 Mar 2027', 100, new Date(2027, 2, 15)]];
    var today = window.SarathiDates.indiaToday();
    var next = rows.find(function (instalment) { return instalment[2] >= today; });
    var summary = row('Annual tax after credits', inr(net))
      + row('Remaining for the year', inr(Math.max(0, net - paid)), 'total');
    if (next) summary += row('Next target · ' + next[0], inr(Math.max(0, net * next[1] / 100 - paid)));
    var body = rows.map(function (r) {
      var target = net * r[1] / 100, short = Math.max(0, target - paid), gone = r[2] < today;
      return '<tr><td>' + r[0] + (gone ? ' <span class="muted small">(date passed)</span>' : '') + '</td><td>' + r[1] + '% (' + inr(target) + ')</td><td class="num">' + (short ? inr(short) : '₹0') + '</td></tr>';
    }).join('');
    out.innerHTML = summary + '<table class="tbl"><thead><tr><th>Due date</th><th>Total due by then</th><th>Balance today</th></tr></thead><tbody>' + body + '</tbody></table>';
  }

  // ---- GST late fee ----
  function runLate() {
    var nil = $('lfType').value === 'nil';
    var reduced = nil || $('lfType').value === 'reduced';
    var cap = reduced ? 500 : Number($('lfTurn').value);
    var days = num('lfDays');
    var delay = $('lfDelay').value === '' ? days : num('lfDelay');
    if (nil) delay = 0;
    $('lfTurn').disabled = reduced;
    var fee = Math.min(days * (reduced ? 20 : 50), cap);
    var principal = nil ? 0 : Math.max(0, num('lfTax') - num('lfCash'));
    var interest = principal * 0.18 * delay / 365;
    $('lfOut').innerHTML = row('Late fee · cap ' + inr(cap), inr(fee))
      + row('Amount subject to interest', inr(principal))
      + row('Interest at 18% · ' + delay + ' days', inr2(interest))
      + row('Estimated total', inr2(fee + interest), 'total');
  }

  // ---- GSTIN and PAN check ----
  var STATES = { '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra and Nagar Haveli and Daman and Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman and Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other Territory', '99': 'Centre Jurisdiction' };
  var PAN = { P: 'Individual', C: 'Company', H: 'Hindu Undivided Family', F: 'Firm or LLP', A: 'Association of persons', B: 'Body of individuals', G: 'Government', J: 'Artificial juridical person', L: 'Local authority', T: 'Trust' };
  function checkChar(g) {
    var c = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', sum = 0;
    for (var i = 0; i < 14; i++) { var v = c.indexOf(g[i]) * (i % 2 === 0 ? 1 : 2); sum += Math.floor(v / 36) + (v % 36); }
    return c[(36 - (sum % 36)) % 36];
  }
  function runGstin() {
    var g = $('gstinIn').value.trim().toUpperCase(), p = $('panIn').value.trim().toUpperCase(), h = '';
    var r = function (ok, t) { return '<p><span class="' + (ok ? 'y' : 'n') + '">' + (ok ? '✓' : '✗') + '</span><span>' + t + '</span></p>'; };
    if (g) {
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) h += r(false, 'This is not a valid GSTIN shape. It has 15 characters: state code, PAN, entity number, Z and a check character.');
      else {
        var ok = checkChar(g) === g[14];
        h += r(ok, ok ? 'The check character matches.' : 'The check character does not match. Look for a typing error.');
        h += r(!!STATES[g.slice(0, 2)], 'State: ' + (STATES[g.slice(0, 2)] || 'unknown code ' + g.slice(0, 2)));
        h += r(!!PAN[g[5]], 'PAN inside it: ' + g.slice(2, 12) + ' (' + (PAN[g[5]] || 'unknown holder type') + ')');
      }
    }
    if (p) { var okp = /^[A-Z]{3}[PCHFABGJLT][A-Z][0-9]{4}[A-Z]$/.test(p); h += r(okp, okp ? 'PAN shape is valid. Holder type: ' + PAN[p[3]] : 'This is not a valid PAN shape. It is 5 letters, 4 digits and 1 letter.'); }
    if (g.length === 15 && ok && okp && STATES[g.slice(0, 2)] && PAN[g[5]]) {
      var matches = g.slice(2, 12) === p;
      h += r(matches, matches ? 'The PAN matches the GSTIN.' : 'The PAN differs from the one in this GSTIN.');
    }
    $('gstinOut').innerHTML = h || '<p class="muted">Type a GSTIN or a PAN to check it.</p>';
  }

  // ---- ITR form finder ----
  function runItr() {
    var c = Array.prototype.map.call(document.querySelectorAll('.itr-src:checked'), function (e) { return e.value; });
    var fl = Array.prototype.map.call(document.querySelectorAll('.itr-flag:checked'), function (e) { return e.value; });
    var has = function (v) { return c.indexOf(v) > -1; }, flag = function (v) { return fl.indexOf(v) > -1; };
    var output = $('itrOut');
    if (!c.length) {
      output.textContent = 'Select an income source to see a possible form.';
      return;
    }
    if (flag('review') || (has('business') && has('presumptive')) || has('capgains') || (has('presumptive') && fl.length)) {
      var checks = [];
      if (has('capgains')) checks.push('asset type, holding period, gain amount and any losses');
      if (has('presumptive')) checks.push('eligibility for presumptive taxation and any other business income');
      if (flag('review')) checks.push('special reporting requirements, audit and filing deadlines');
      output.textContent = 'More information needed. Check ' + checks.join(' and ') + ' before choosing a form.';
      return;
    }
    var flagged = fl.length > 0;
    var code = 'ITR-1', due = '31 July 2027', why = 'For a resident individual with income up to ₹50 lakh from salary or pension, one house property and other sources such as interest.',
      docs = ['Form 16 from each employer', 'AIS, TIS and Form 26AS', 'Bank interest certificates', 'Deduction proofs, if you choose the old regime'];
    if (has('business')) { code = 'ITR-3'; due = '31 August 2027 (no audit)'; why = 'For income from a business or profession that is not taxed under the presumptive schemes, partnership remuneration, or trading in futures and options.'; docs = ['Profit and loss account and balance sheet', 'Twelve months of bank statements', 'GST turnover reconciliation, if registered', 'AIS, TIS, Form 26AS and loan interest statements']; }
    else if (has('presumptive')) { code = 'ITR-4'; due = '31 August 2027 (no audit)'; why = 'For an eligible resident individual with income up to ₹50 lakh who uses section 58 presumptive taxation.'; docs = ['Yearly turnover or receipts summary', 'Business bank statements', 'Form 26AS, AIS and TIS', 'GST return summary, if registered']; }
    else if (flagged) { code = 'ITR-2'; due = '31 July 2027'; why = 'For individuals without business income whose circumstances may exclude the simplified return.'; docs = ['Form 16 and salary details', 'Broker tax profit and loss and capital gains statement', 'Dividend and interest statements', 'AIS, TIS and Form 26AS']; if (flag('foreign')) docs.push('Foreign account, share and income details for Schedule FA'); }
    $('itrOut').innerHTML = '<div class="out"><div class="row total"><span>Possible form: ' + code + '</span><span>Indicative date: ' + due + '</span></div></div><p style="margin-top:14px">' + why + '</p><h4 style="margin:14px 0 6px">Keep ready</h4><ul class="ticks" style="margin-top:6px">' + docs.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul>'
      + '<p class="muted small" style="margin-top:12px">A company, an LLP and a trust use other forms. If you are not sure, ask us before you file.</p>';
  }

  // Never silently calculate from invalid amounts, even after switching modes.
  function validate(ids, output, calculate) {
    return function () {
      if (output === 'lfOut') {
        ['lfTax', 'lfCash', 'lfDelay'].forEach(function (id) {
          $(id).disabled = $('lfType').value === 'nil';
        });
      }
      var invalid = ids.find(function (id) {
        var field = $(id);
        if (field.disabled) return false;
        return (field.validity && !field.validity.valid) || Number(field.value) > 1000000000000;
      });
      if (invalid) {
        var field = $(invalid);
        var label = field.labels?.[0]?.firstChild?.textContent || 'Amount';
        $(output).textContent = label + ' — ' + (field.validationMessage || 'Enter a value up to ₹1 trillion.');
        if (output === 'itOut') $('itVerdict').textContent = '';
        return;
      }
      calculate();
    };
  }
  runIncome = validate(['itGross', 'itOther', 'itDed'], 'itOut', runIncome);
  runGst = validate(['gAmt'], 'gOut', runGst);
  runAdvance = validate(['aTax', 'aTds', 'aPaid'], 'aOut', runAdvance);
  runLate = validate(['lfDays', 'lfTax', 'lfCash', 'lfDelay'], 'lfOut', runLate);

  // wire up
  ['itGross', 'itOther', 'itAge', 'itDed'].forEach(function (i) { $(i).addEventListener('input', runIncome); });
  ['gAmt', 'gRate', 'customRate'].forEach(function (i) { $(i).addEventListener('input', runGst); });
  seg('gMode', function (v) { gMode = v; runGst(); }); seg('gSupply', function (v) { gSupply = v; runGst(); });
  ['aTax', 'aTds', 'aPaid', 'aSenior'].forEach(function (i) { $(i).addEventListener('input', runAdvance); });
  seg('aScheme', function (v) { aScheme = v; runAdvance(); });
  ['lfType', 'lfTurn', 'lfDays', 'lfTax', 'lfCash', 'lfDelay'].forEach(function (i) { $(i).addEventListener('input', runLate); });
  ['gstinIn', 'panIn'].forEach(function (i) { $(i).addEventListener('input', runGstin); });
  document.querySelectorAll('.itr-src, .itr-flag').forEach(function (c) { c.addEventListener('change', runItr); });
  runIncome(); runGst(); runAdvance(); runLate(); runGstin(); runItr();
  var first = (location.hash || '').slice(1);
  show(document.getElementById('t-' + first) ? first : 'income');
  $('toolsFallback').hidden = true;
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (document.getElementById('t-' + h)) show(h); });
})();
