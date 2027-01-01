/* MazTV GA4 interaction tracking. Requires the site-wide gtag config. */
(function () {
  if (window.__maztvAnalyticsBound) return;
  window.__maztvAnalyticsBound = true;

  function send(name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, Object.assign({
        page_location: window.location.href,
        page_title: document.title
      }, params || {}));
    }
  }

  window.addEventListener('click', function (event) {
    const target = event.target;
    if (!target || !target.closest) return;

    const trialButton = target.closest('#trial-button');
    if (trialButton) {
      send('trial_form_open', {
        button_text: (trialButton.innerText || '').trim()
      });
    }

    const anchor = target.closest('a[href]');
    if (!anchor) return;

    const rawHref = anchor.getAttribute('href') || '';
    const href = anchor.href || '';
    let eventName = '';

    if (/^mailto:/i.test(rawHref)) {
      eventName = 'email_click';
    } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      eventName = 'whatsapp_click';
    } else if (/^https?:\/\/(discord\.gg|discord\.com\/invite)\//i.test(href)) {
      eventName = 'discord_click';
    }

    if (eventName) {
      send(eventName, {
        link_url: href,
        link_text: (anchor.innerText || anchor.getAttribute('aria-label') || '').trim()
      });
    }
  }, true);

  document.addEventListener('focusin', function (event) {
    const field = event.target;
    if (!field || !field.closest || !field.closest('#trial-request-form')) return;
    if (window.__maztvTrialFormStarted) return;
    window.__maztvTrialFormStarted = true;
    send('trial_form_engaged', {
      field_id: field.id || '',
      form_id: 'trial-request-form'
    });
  }, true);
})();
