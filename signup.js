/* Email sign-up and session registration. Sends the form to Kit without leaving the page.
   If that fails, the visitor sees a message with an email address to use instead. */
(function () {
  document.querySelectorAll('form.signup-form').forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var error = form.querySelector('.form-error');
    var done = document.getElementById(form.getAttribute('data-done'));
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) { return; }
      var label = button.textContent;
      button.disabled = true;
      button.textContent = 'Sending...';
      error.hidden = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || d.status === 'failed') { throw new Error('not accepted'); } }); })
        .then(function () {
          if (window.posthog) { posthog.capture(form.getAttribute('data-event')); }
          form.hidden = true;
          done.hidden = false;
          done.focus();
        })
        .catch(function () {
          error.textContent = "That didn't go through. Please try again, or write to grant@sirenstosyntax.com and I'll add you.";
          error.hidden = false;
          button.disabled = false;
          button.textContent = label;
        });
    });
  });
  document.querySelectorAll('[data-session-link]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.posthog) { posthog.capture('session_link_click', { location: a.getAttribute('data-session-link') }); }
    });
  });
})();
