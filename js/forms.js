/* PrimeStrategy: sends forms to Formspree without leaving the page.
   A form needs data-ps-form="contact" (or "careers"); the link comes from js/site-config.js. */
(function () {
  'use strict';
  var cfg = (window.PS_CONFIG && window.PS_CONFIG.forms) || {};

  [].slice.call(document.querySelectorAll('form[data-ps-form]')).forEach(function (form) {
    var key = form.getAttribute('data-ps-form');
    var url = cfg[key];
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

      if (!url || url.indexOf('https://formspree.io/f/') !== 0) {
        say(errText, 'error');
        return;
      }

      if (window.location.protocol === 'file:') {
        say('Please test this form via a web server (http://localhost or your live domain), not directly from a file:// path.', 'error');
        return;
      }

      busy = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      if (status) status.hidden = true;

      fetch(url, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok) {
              var detail = '';
              if (data && Array.isArray(data.errors) && data.errors.length) {
                detail = data.errors.map(function (err) { return err.message; }).join(' ');
              } else if (data && data.error) {
                detail = data.error;
              }
              throw new Error(detail || errText);
            }
            return data;
          });
        })
        .then(function () {
          form.reset();
          say(okText, 'ok');
          /* let the page refresh labels and progress after the reset */
          setTimeout(function () { form.dispatchEvent(new Event('change', { bubbles: true })); }, 0);
        })
        .catch(function (err) {
          say((err && err.message) ? err.message : errText, 'error');
        })
        .then(function () {
          busy = false;
          if (btn) { btn.disabled = false; btn.textContent = label; }
        });
    });
  });
})();