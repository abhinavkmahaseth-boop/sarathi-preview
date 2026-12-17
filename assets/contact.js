// /contact/: the enquiry form. It is sent to the place set in SITE.leads (assets/config.js) once SITE.leads.enabled is true.
// If saving is not switched on, or fails, the person is told so and shown WhatsApp / email where those are set. Nothing is claimed as sent when it was not.
(function () {
  var S = window.SITE || {}, L = S.leads || {}, f = document.getElementById('leadForm'), msg = document.getElementById('leadMsg');
  if (!L.enabled || !L.url) return;
  var endpoint;
  try {
    endpoint = new URL(L.url, location.origin);
  } catch {
    return;
  }
  if (endpoint.origin !== location.origin || endpoint.protocol !== 'https:') return;
  f.action = endpoint.href;
  var q = new URLSearchParams(location.search);
  var fragment = new URLSearchParams(location.hash.slice(1));
  if (q.get('service')) { var s = f.elements.service; for (var i = 0; i < s.options.length; i++) if (s.options[i].value === q.get('service')) s.selectedIndex = i; }
  if (fragment.get('notes')) f.elements.notes.value = fragment.get('notes').slice(0, 1500);   // the list sent from /find/: service names only, no personal details
  function say(cls, html) { msg.className = 'notice ' + cls; msg.innerHTML = html; msg.focus(); }
  function other() {
    var b = [];
    if (S.whatsapp) b.push('<a href="https://wa.me/' + S.whatsapp + '">WhatsApp us</a>');
    if (S.email) b.push('<a href="mailto:' + S.email + '">email ' + S.email + '</a>');
    if (S.phone) b.push('call ' + S.phone);
    return b.length ? ' You can ' + b.join(', or ') + ' instead.' : '';
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (f.elements.website.value) return;                                  // hidden field: only bots fill it
    var d = { name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), email: f.elements.email.value.trim(),
      entity: f.elements.entity.value, service: f.elements.service.value, notes: f.elements.notes.value.trim().slice(0, 2000), source: 'website', consent: f.elements.consent.checked };
    if (!d.name || !/^[+\d][\d\s-]{7,}$/.test(d.phone) || !/^\S+@\S+\.\S+$/.test(d.email)) return say('err', 'Please give your name, a phone number and an email address.');
    if (!d.consent) return say('err', 'Please tick the box so we may use these details to reply.');
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
    fetch(endpoint.href, { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) {
        if (!r.ok || r.redirected) throw new Error('status ' + r.status);
        f.reset(); say('ok', 'Thank you. We have your details and will reply by phone or email.');
      })
      .catch(function () { say('err', 'We could not send this just now.' + (other() || ' Please try again in a few minutes.')); })
      .then(function () { btn.disabled = false; btn.textContent = 'Send enquiry'; });
  });
  document.getElementById('leadUnavailable').hidden = true;
  document.getElementById('leadNext').hidden = false;
  f.hidden = false;
})();
