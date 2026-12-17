// /find/: turns a few answers into the services that apply and the dates to watch. Nothing is sent anywhere; the list only travels
// to the contact form if the person presses "Send this list to us", and then as service names only.
(function () {
  var f = document.getElementById('finder'), D = window.SarathiDates, idx; try { idx = JSON.parse(document.getElementById('svcById').textContent); } catch (x) { return; }
  var list = document.getElementById('resList'), dates = document.getElementById('resDates'), cnt = document.getElementById('resCount'), send = document.getElementById('resSend');
  var val = function (n) { var e = f.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; };
  var on = function (k) { return !!f.querySelector('input[name="q-' + k + '"]:checked'); };

  function answers() {
    var a = { who: val('who'), turn: val('turn'), sell: val('sell') || 'both', emp: val('emp') || 'none' };
    ['gst', 'qrmp', 'ecom', 'tds', 'export', 'food', 'brand', 'invest', 'nri', 'behind', 'loan', 'notice', 'diy'].forEach(function (k) { a[k] = on(k); });
    if (a.qrmp) a.gst = true;
    a.staff = a.emp !== 'none';
    return a;
  }
  // each rule: [service id, reason shown under it]. The first reason given for a service is kept.
  function pick(a) {
    var r = [], seen = {}, add = function (id, why) { if (idx[id] && !seen[id]) { seen[id] = 1; r.push([id, why]); } };
    var biz = a.who === 'proprietor' || a.who === 'firm' || a.who === 'company';
    if (a.who === 'new') { add('f-company', 'You are starting out: a private limited company is the usual choice for a growing business.'); add('f-llp', 'An LLP or partnership suits a smaller team.'); add('f-small', 'A proprietorship needs only a few registrations to begin.'); }
    if (a.who === 'individual') { add('itr', 'Check your filing requirements against your income and other reporting obligations.'); }
    if (biz) add('itr', 'Your income tax return is due every year.');
    if (a.who === 'company') { add('f-annual', 'Companies file yearly returns and financial statements with the registrar.'); add('f-director', 'Directors need DIN and a yearly KYC.'); }
    if (a.who === 'firm') add('f-annual', 'LLPs file yearly returns with the registrar.');
    if (a.who === 'trust') { add('i-trust', 'A trust or society needs 12A and 80G to be exempt and to give donors a deduction.'); add('itr', 'Trusts file an income tax return each year.'); add('fs', 'Trusts keep yearly statements in the prescribed format.'); }
    if (biz || a.who === 'trust') { add('books', 'Every business needs books written up from the bank and vouchers.'); add('fs', 'Year-end statements for your banker, auditor and return.'); }
    if (a.gst) {
      add('gst', a.qrmp ? 'You file quarterly under the QRMP scheme, with the tax paid every month.' : 'You are registered under GST, so returns are due every month unless you chose the quarterly scheme.');
      add('g-working', 'A working you check before each return is filed.'); add('g-recon', 'Match your purchases to what suppliers have filed.');
      // the annual return is compulsory only above ₹2 crore; the ₹1 to ₹5 crore band straddles that, so it is shown as "may apply"
      if (a.turn === 'big') add('g-annual', 'Above ₹5 crore turnover the annual return applies, with a reconciliation statement.');
      else if (a.turn === 'high') add('g-annual', 'The annual return is compulsory above ₹2 crore turnover and optional up to it. We check which side you are on.');
    }
    else if (biz) {
      // goods: ₹40 lakh (₹20 lakh in a few states); services, or goods and services together: ₹20 lakh
      var near = a.sell === 'goods' ? (a.turn === 'high' || a.turn === 'big') : (a.turn === 'mid' || a.turn === 'high' || a.turn === 'big');
      if (near) add('gst', a.sell === 'goods' ? 'Check your state and product eligibility for the goods-only registration threshold.' : 'Services and mixed supplies generally have a ₹20 lakh threshold. Check state limits and compulsory registration rules.');
      else if (a.sell === 'goods' && a.turn === 'mid') add('gst', 'Your turnover is between ₹20 lakh and ₹1 crore. The limit for goods is ₹40 lakh (₹20 lakh in a few states), so we check whether you must register.');
      else if (a.ecom) add('gst', 'Sellers on e-commerce portals often need registration even below the limit. We confirm for your case.');
    }
    if (a.gst && a.turn === 'big') add('g-export', 'Check e-invoicing for covered transactions based on prior-year turnover and exemptions.');
    if (a.export) { add('r-iec', 'Importers and exporters need an Import Export Code.'); add('g-export', 'Exports without tax need a letter of undertaking.'); add('g-refund', 'Exporters can claim refunds of tax paid.'); }
    if (a.staff) {
      add('payroll', a.emp === 'few' ? 'A monthly salary register and payslips.' : 'Salary registers, PF and ESIC files every month.');
      if (a.emp === 'ten' || a.emp === 'twenty') add('r-pfesi', 'ESIC usually starts at 10 employees and provident fund at 20, subject to wage limits. We confirm which apply.');
    }
    if (a.tds || a.staff) add('tds', a.tds ? 'You deduct TDS, so deposits and quarterly returns apply.' : 'If salaries are above the taxable limit, tax is deducted and returned every quarter.');
    if (a.food) add('r-fssai', 'Food businesses need an FSSAI registration or licence.');
    if (a.brand) add('ip-tm', 'Protect your name or logo with a trademark.');
    if (a.invest) add('i-cg', 'Gains on shares, funds or property are worked out from your statements.');
    if (a.nri) add('i-nri', 'Income from India is taxed here even when you live abroad.');
    if (biz && (a.turn === 'high' || a.turn === 'big')) add('i-audit', 'A tax audit may apply to a business with turnover above ₹1 crore.');
    if (a.behind) add('books', 'We catch up months or years of pending bank statements.');
    if (a.loan) add('a-loan', 'Banks ask for projected statements and stock statements built from your books.');
    if (a.notice) { add('notices', 'We reply to GST and income tax notices.'); if (a.gst) add('g-notice', 'Replies to GST notices, appeals and audits.'); }
    if (a.diy) add('software', 'Set up the accounting module of Sarathi Books for your own team.');
    return r;
  }
  function render() {
    var a = answers(), r = pick(a);
    cnt.textContent = r.length;
    list.innerHTML = r.length ? r.map(function (x) { var s = idx[x[0]]; return '<a class="rrow" href="/sarathi-preview/services/' + x[0] + '/"><b>' + s[0] + '</b><small>' + x[1] + '</small></a>'; }).join('')
      : '<p class="res-empty">Answer the questions on the left and your list appears here.</p>';
    // dates: only the kinds that apply to the answers
    if (D) {
      var biz = a.who === 'proprietor' || a.who === 'firm' || a.who === 'company', cats = { ITR: a.who !== 'new', GST: a.gst, TDS: a.tds || a.staff, Payroll: a.emp === 'ten' || a.emp === 'twenty', 'Advance Tax': biz || a.invest };
      document.getElementById('qrmpGroup').hidden = !a.qrmp;
      var next = D.build(f.elements.group.value).filter(function (e) {
        if (!cats[e.cat]) return false;
        if (e.frequency === 'monthly') return !a.qrmp;
        if (e.frequency === 'quarterly') return a.qrmp;
        return true;
      }).slice(0, 4);
      dates.innerHTML = next.length ? next.map(D.row).join('') : '<p class="res-empty">No dates to show yet.</p>';
    }
    if (!window.SITE || !window.SITE.leads || !window.SITE.leads.enabled) return;
    send.textContent = 'Review this list on the contact form';
    var names = r.map(function (x) { return idx[x[0]][0]; });
    send.href = '/sarathi-preview/contact/?service=' + encodeURIComponent('Not sure yet') + '#notes=' + encodeURIComponent(names.length ? 'From the Find what you need page: ' + names.join('; ') + '.' : '');
  }
  // a tile on the home page can open this page with an answer already chosen
  try {
    var qs = new URLSearchParams(location.search), w = qs.get('who');
    if (w === 'nri') { w = 'individual'; var n = f.querySelector('input[name="q-nri"]'); if (n) n.checked = true; }
    var r = w && f.querySelector('input[name="who"][value="' + w + '"]'); if (r) r.checked = true;
  } catch (e) {}
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', render);
  render();
})();
