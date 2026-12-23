/* Email sign-up and session registration. Sends the form to Kit without leaving the page.
   If that fails, the visitor sees a message with an email address to use instead.
   Kit holds some sign-ups back ("quarantined") until the person passes a quick robot check.
   Those are not signed up yet, so show Kit's check here and only say it worked once Kit does. */
(function () {
  var KIT = 'https://app.kit.com';
  function showCheck(form, url, done, finish) {
    var box = document.createElement('div');
    var heading = document.createElement(done.querySelector('h2') ? 'h2' : 'h3');
    var text = document.createElement('p');
    var frame = document.createElement('iframe');
    var other = document.createElement('p');
    var link = document.createElement('a');
    box.className = 'form-done form-check';
    box.tabIndex = -1;
    heading.textContent = 'One quick check.';
    text.textContent = "You're not signed up yet. My email service needs to make sure you're a person, so please finish this check.";
    frame.src = url;
    frame.title = 'Security check from Kit, the email service';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open the check in a new tab';
    other.appendChild(document.createTextNode("Can't see it? "));
    other.appendChild(link);
    other.appendChild(document.createTextNode(', or write to grant@sirenstosyntax.com.'));
    [heading, text, frame, other].forEach(function (el) { box.appendChild(el); });
    form.hidden = true;
    form.parentNode.insertBefore(box, form.nextSibling);
    box.focus();
    window.addEventListener('message', function confirmed(e) {
      if (e.origin !== KIT || e.source !== frame.contentWindow) { return; }
      if (String(typeof e.data === 'string' ? e.data : JSON.stringify(e.data)).indexOf('ckjs:guard:confirmed') === -1) { return; }
      window.removeEventListener('message', confirmed);
      box.parentNode.removeChild(box);
      finish();
    });
  }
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
        .then(function (r) {
          return r.json().then(function (d) {
            if (!r.ok || d.status === 'failed') { throw new Error('not accepted'); }
            return d;
          });
        })
        .then(function (d) {
          function finish() {
            if (window.posthog) { posthog.capture(form.getAttribute('data-event')); }
            form.hidden = true;
            done.hidden = false;
            done.focus();
          }
          if (d.status !== 'quarantined') { finish(); return; }
          if (!d.url) { throw new Error('no address for the check'); }
          var url = new URL(d.url, KIT);
          if (url.origin !== KIT) { throw new Error('unexpected address'); }
          showCheck(form, url.href, done, finish);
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
