/* MazTV GA4 interaction tracking. Requires the site-wide gtag config. */
(function () {
  if (window.__maztvAnalyticsBound) return;
  window.__maztvAnalyticsBound = true;

  window.addEventListener('click', function (event) {
    const anchor = event.target && event.target.closest
      ? event.target.closest('a[href]')
      : null;
    if (!anchor || typeof window.gtag !== 'function') return;

    const href = anchor.href || '';
    let eventName = '';

    if (/^(mailto:)/i.test(anchor.getAttribute('href') || '')) {
      eventName = 'email_click';
    } else if (/https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      eventName = 'whatsapp_click';
    } else if (/https?:\/\/(discord\.gg|discord\.com\/invite)\//i.test(href)) {
      eventName = 'discord_click';
    }

    if (eventName) {
      window.gtag('event', eventName, {
        link_url: href,
        link_text: (anchor.innerText || anchor.getAttribute('aria-label') || '').trim()
      });
    }
  }, true);
})();