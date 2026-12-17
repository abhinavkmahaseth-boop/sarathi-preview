// Statutory due dates, built from the rules for the next ten months. Used by the home page and /deadlines/.
// Extensions are notified separately; this lists the default dates. Rules: GSTR-1 on the 11th, GSTR-3B on the 20th, TDS deposit on the 7th (30 April for March).
window.SarathiDates = (function () {
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var fmt = function (d) { return String(d.getDate()).padStart(2, '0') + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
  // Use the Indian calendar day even when a visitor is overseas.
  function indiaToday() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric'
    }).format(new Date()).split('/');
    return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  }
  function build(group) {
    var today = indiaToday(); var ev = [];
    for (var i = -1; i <= 10; i++) {
      var due = new Date(today.getFullYear(), today.getMonth() + i, 1), prev = new Date(due.getFullYear(), due.getMonth() - 1, 1), p = FULL[prev.getMonth()] + ' ' + prev.getFullYear();
      ev.push({ d: new Date(due.getFullYear(), due.getMonth(), 11), cat: 'GST', frequency: 'monthly', title: 'Monthly GSTR-1, outward supplies (' + p + ')', who: 'Monthly filers. Quarterly (QRMP) filers file on the 13th after the quarter.' });
      ev.push({ d: new Date(due.getFullYear(), due.getMonth(), 20), cat: 'GST', frequency: 'monthly', title: 'Monthly GSTR-3B, monthly return and payment (' + p + ')', who: 'Monthly filers. Quarterly (QRMP) filers: the 22nd or 24th, by state group.' });
      var year = due.getFullYear(), month = due.getMonth();
      if (month % 3 === 0) {
        var period = 'quarter ending ' + p;
        ev.push({ d: new Date(year, month, 13), cat: 'GST', frequency: 'quarterly',
          title: 'QRMP GSTR-1, ' + period, who: 'Quarterly filers' });
        var days = group === '22' || group === '24' ? [Number(group)] : [22, 24];
        days.forEach(function (day) {
          ev.push({ d: new Date(year, month, day), cat: 'GST', frequency: 'quarterly',
            title: 'QRMP GSTR-3B, ' + period + ' (group ' + day + ')',
            who: 'Only for registrations assigned the ' + day + (day === 22 ? 'nd' : 'th') + ' by the GST portal.' });
        });
      } else {
        ev.push({ d: new Date(year, month, 25), cat: 'GST', frequency: 'quarterly',
          title: 'QRMP payment, if due (' + p + ')', who: 'First two months of the quarter, via PMT-06 where required.' });
      }
      if ([2, 5, 8, 11].includes(month)) {
        var start = month === 2 ? year - 1 : year;
        var percent = {2: 100, 5: 15, 8: 45, 11: 75}[month];
        ev.push({ d: new Date(year, month, 15), cat: 'Advance Tax',
          title: 'Advance tax, tax year ' + start + '-' + String(start + 1).slice(-2) + ' (' + percent + '% cumulative)',
          who: 'Regular instalments where applicable. Eligible presumptive taxpayers pay by 15 March.' });
      }
      ev.push({ d: new Date(due.getFullYear(), due.getMonth() === 3 ? 3 : due.getMonth(), due.getMonth() === 3 ? 30 : 7), cat: 'TDS', title: 'TDS and TCS deposit (' + p + ')', who: 'Deductors and collectors other than government. The March deposit is due on 30 April.' });
      ev.push({ d: new Date(due.getFullYear(), due.getMonth(), 15), cat: 'Payroll', title: 'PF and ESIC contributions (' + p + ')', who: 'Employers registered under EPF and ESIC. Professional tax dates differ by state.' });
    }
    [[2026, 12, 31, 'GST', 'GSTR-9 and 9C, annual return (FY 2025-26)', 'Regular taxpayers above the turnover limits'],
     [2026, 12, 31, 'ITR', 'Belated return (AY 2026-27, or before assessment if earlier)', 'For a missed original filing deadline'],
     [2027, 3, 31, 'ITR', 'Revised return (AY 2026-27, or before assessment if earlier)', 'For corrections to an eligible return. A fee may apply.'],
     [2027, 1, 31, 'TDS', 'TDS and TCS returns for October to December 2026', 'All deductors and collectors'],
     [2027, 5, 31, 'TDS', 'TDS and TCS returns for January to March 2027', 'All deductors and collectors'],
     [2027, 7, 31, 'ITR', 'Income tax return, tax year 2026-27, salaried and no-audit cases', 'Individuals and HUFs without business income'],
     [2027, 7, 31, 'TDS', 'TDS and TCS returns for April to June 2027', 'All deductors and collectors'],
     [2027, 8, 31, 'ITR', 'Income tax return, tax year 2026-27, business and profession without audit', 'No-audit business and profession cases'],
     [2027, 10, 31, 'TDS', 'TDS and TCS returns for July to September 2027', 'All deductors and collectors']
    ].forEach(function (a) { ev.push({ d: new Date(a[0], a[1] - 1, a[2]), cat: a[3], title: a[4], who: a[5] }); });
    return ev.filter(function (e) { return e.d >= today; }).sort(function (x, y) { return x.d - y.d || x.cat.localeCompare(y.cat); })
      .map(function (e) { e.date = fmt(e.d); e.left = Math.round((e.d - today) / 864e5); e.month = FULL[e.d.getMonth()] + ' ' + e.d.getFullYear(); return e; });
  }
  // Shared by the home page desk and the Deadlines page: a ring that is fuller the nearer the date, and the wording for "how far".
  function when(left) { return left === 0 ? 'Today' : left === 1 ? 'Tomorrow' : 'in ' + left + ' days'; }
  function ring(left) {
    var C = 113.1, f = 1 - Math.min(left, 30) / 30, hot = left <= 5;
    return '<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="#d9e4e0" stroke-width="4"/><circle cx="22" cy="22" r="18" fill="none" stroke="' + (hot ? '#c27c2c' : '#0e5a4b') + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C + '" transform="rotate(-90 22 22)"/><text x="22" y="26.5" text-anchor="middle" font-size="13" font-weight="700" fill="#15221e">' + left + '</text></svg>';
  }
  function row(e) { return '<div class="drow">' + ring(e.left) + '<div><b>' + e.title + '</b><small>' + e.cat + '</small></div><span class="due' + (e.left <= 5 ? ' hot' : '') + '">' + e.date.slice(0, 6) + '<small>' + when(e.left) + '</small></span></div>'; }
  return { indiaToday: indiaToday, build: build, fmt: fmt, when: when, ring: ring, row: row };
})();
