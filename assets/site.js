// Shared behaviour of the website pages: menu, year, contact line, a small toast. No libraries.
(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    function setMenu(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
      var groups = nav.querySelector('details');
      if (!open && groups) groups.open = false;
    }
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (event) {
      if (nav.classList.contains('open') && !event.target.closest('.site-head')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        btn.focus();
      }
    });
    document.addEventListener('focusin', function (event) {
      if (nav.classList.contains('open') && !event.target.closest('.site-head')) setMenu(false);
    });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', function () { setMenu(false); });
  }
  // Services menu (desktop): opens on hover or focus, or on a click of the arrow area; Escape closes. Without script the link goes to /services/.
  var mw = document.querySelector('.mega-wrap'), mg = document.getElementById('mega');
  if (mw && mg) {
    var trig = mw.querySelector('.mega-trigger'), head = mw.closest('.site-head'), t0;
    var wide = function () { return window.matchMedia('(min-width: 1021px)').matches; };
    var show = function (on) { clearTimeout(t0); mg.hidden = !on; trig.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    var pick = function (id) {
      mg.querySelectorAll('.mg-tab').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.g === id ? 'true' : 'false'); });
      mg.querySelectorAll('.mg-panel').forEach(function (p) { p.hidden = p.dataset.g !== id; });
    };
    [mw, mg].forEach(function (e) {
      e.addEventListener('mouseenter', function () { if (wide()) show(true); });
      e.addEventListener('mouseleave', function () { t0 = setTimeout(function () { show(false); }, 160); });
    });
    var quiet = false;   // focus put back on the trigger after Escape must not reopen the menu
    trig.addEventListener('focus', function () { if (wide() && !quiet) show(true); });
    trig.addEventListener('click', function (e) { if (wide() && mg.hidden) { e.preventDefault(); show(true); } });
    mg.querySelectorAll('.mg-tab').forEach(function (b) {
      b.addEventListener('mouseenter', function () { pick(b.dataset.g); });
      b.addEventListener('focus', function () { pick(b.dataset.g); });
      b.addEventListener('click', function () { pick(b.dataset.g); });
    });
    // keyboard: Down arrow on Services moves into the menu; Up/Down walk the groups, Right enters a group's list, Left comes back; Escape closes
    var tabs = [].slice.call(mg.querySelectorAll('.mg-tab'));
    trig.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && wide()) { e.preventDefault(); show(true); tabs[0].focus(); } });
    mg.addEventListener('keydown', function (e) {
      var t = document.activeElement, i = tabs.indexOf(t);
      if (i > -1 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); tabs[(i + (e.key === 'ArrowDown' ? 1 : tabs.length - 1)) % tabs.length].focus(); }
      else if (i > -1 && e.key === 'ArrowRight') { var a = mg.querySelector('.mg-panel:not([hidden]) a'); if (a) { e.preventDefault(); a.focus(); } }
      else if (i === -1 && e.key === 'ArrowLeft') { var cur = mg.querySelector('.mg-tab[aria-selected="true"]'); if (cur && t.closest('.mg-panel')) { e.preventDefault(); cur.focus(); } }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mg.hidden) { show(false); quiet = true; trig.focus(); quiet = false; } });
    document.addEventListener('click', function (e) { if (!mg.hidden && !e.target.closest('.mega-wrap, .mega')) show(false); });
    if (head) head.addEventListener('focusout', function (e) { if (!mw.contains(e.relatedTarget) && !mg.contains(e.relatedTarget)) show(false); });
  }
  // dark mode: follows the device unless the person picked one; the choice is remembered where the browser allows
  var tb = document.querySelector('.theme-btn'), root = document.documentElement;
  var dark = function () { return root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; };
  var showTheme = function () { if (tb) { tb.setAttribute('aria-pressed', dark() ? 'true' : 'false'); tb.querySelector('span').textContent = dark() ? 'Light mode' : 'Dark mode'; } };
  if (tb) { showTheme(); tb.addEventListener('click', function () { var n = dark() ? 'light' : 'dark'; root.dataset.theme = n; try { localStorage.setItem('sarathi-theme', n); } catch (e) {} showTheme(); }); }
  // phone: a bar with two actions appears once the person has scrolled past the first screen (not on the pages that are the action)
  var mb = document.getElementById('mbar');
  if (mb && !/^\/(contact|find)\//.test(location.pathname.slice(16))) {
    var tick = false;
    window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { mb.classList.toggle('show', window.scrollY > 520); tick = false; }); }, { passive: true });
  }
  document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  var S = window.SITE || {};
  var line = document.querySelector('[data-site-line]');
  if (line) {
    var bits = [];
    if (S.phone) bits.push('<a href="tel:' + S.phone.replace(/[^+\d]/g, '') + '">' + S.phone + '</a>');
    if (S.email) bits.push('<a href="mailto:' + S.email + '">' + S.email + '</a>');
    if (S.address) bits.push(S.address);
    line.innerHTML = bits.join('<br>');
  }
  // any element marked data-site="phone|email|address" is shown only when the value is set
  document.querySelectorAll('[data-site]').forEach(function (e) {
    var v = S[e.getAttribute('data-site')];
    if (!v || (Array.isArray(v) && !v.length)) { e.classList.add('hidden'); return; }
    var t = e.querySelector('[data-val]') || e;
    var k = e.getAttribute('data-site');
    if (Array.isArray(v)) { t.innerHTML = '<ul class="ticks" style="margin:0">' + v.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; return; }
    t.innerHTML = k === 'phone' ? '<a href="tel:' + v.replace(/[^+\d]/g, '') + '">' + v + '</a>' : k === 'email' ? '<a href="mailto:' + v + '">' + v + '</a>' : v;
  });
  var tt;
  window.toast = function (msg) {
    var t = document.querySelector('.toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast', role: 'status' }));
    t.textContent = msg; t.classList.remove('hidden'); clearTimeout(tt); tt = setTimeout(function () { t.classList.add('hidden'); }, 3200);
  };
  window.inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
})();
