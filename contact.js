/* Contact form. Sends the message without leaving the page.
   Only says "sent" when the form service confirms it. If anything fails, the visitor's
   words stay in the form and they get an email address to use instead.
   Analytics get a count of sent or failed messages, never what was typed. */
(function () {
  var form = document.getElementById('contact-form');
  if (!form || !window.fetch || !window.URLSearchParams) { return; }
  var button = form.querySelector('button[type="submit"]');
  var error = form.querySelector('.form-error');
  var done = document.getElementById('contact-done');
  function count(name) {
    try { if (window.posthog) { posthog.capture(name); } } catch (ignore) { /* never let counting break the form */ }
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) { return; }
    var label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending...';
    error.hidden = true;
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    })
      .then(function (r) {
        if (!r.ok) { throw new Error('not accepted'); }
        document.getElementById('contact-done-email').textContent = form.elements.email.value;
        form.hidden = true;
        done.hidden = false;
        done.focus();
        form.reset();
        count('contact_form_sent');
      })
      .catch(function () {
        error.textContent = "That didn't go through. Your message is still here, so please try again, or email me at grant@sirenstosyntax.com.";
        error.hidden = false;
        count('contact_form_failed');
      })
      .then(function () {
        button.disabled = false;
        button.textContent = label;
      });
  });
})();
