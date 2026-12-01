/* PrimeStrategy: sends forms to Formspree without leaving the page.
   A form needs data-ps-form="contact" (or "careers"); the link comes from js/site-config.js. */
(function () {
  'use strict';
  var cfg = (window.PS_CONFIG && window.PS_CONFIG.forms) || {};

  [].slice.call(document.querySelectorAll('form[data-ps-form]')).forEach(function (form) {
    var url = cfg[form.getAttribute('data-ps-form')];
    var btn = form.querySelector('[type="submit"]');
    var status = form.querySelector('.ps-form-status');
    var label = btn ? btn.textContent : '';
    var busy = false;
    var okText = form.getAttribute('data-success') || 'Thank you. Your message has been sent.';
    var errText = form.getAttribute('data-error') || 'Sorry, your message could not be sent. Please try again.';

    function say(msg, type) {
      if (!status) return;
      status.textContent = msg;
      status.className = 'ps-form-status is-' + type;
      status.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      if (!url || url.indexOf('https://formspree.io/f/') !== 0) { say(errText, 'error'); return; }
      busy = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      if (status) status.hidden = true;

      fetch(url, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (res) { if (!res.ok) throw new Error('rejected'); })
        .then(function () {
          form.reset();
          say(okText, 'ok');
          /* let the page refresh labels and progress after the reset */
          setTimeout(function () { form.dispatchEvent(new Event('change', { bubbles: true })); }, 0);
        })
        .catch(function () { say(errText, 'error'); })
        .then(function () {
          busy = false;
          if (btn) { btn.disabled = false; btn.textContent = label; }
        });
    });
  });
})();