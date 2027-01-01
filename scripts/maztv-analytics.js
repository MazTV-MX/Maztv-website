/* MazTV first-party funnel tracking plus GA4. No personal form fields are collected. */
(function () {
  if (window.__maztvAnalyticsBound) return;
  window.__maztvAnalyticsBound = true;

  const endpoint = 'https://hjhwokpoxvjcveeahpah.supabase.co/functions/v1/website-analytics-event';
  const allowedEvents = new Set([
    'page_view', 'trial_options_view', 'trial_form_open', 'trial_form_engaged',
    'trial_form_validation_error', 'trial_request_submit', 'whatsapp_click',
    'email_click', 'discord_click', 'plans_cta_click', 'device_guide_click'
  ]);

  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }

  function storedId(key) {
    try {
      let value = localStorage.getItem(key);
      if (!value) { value = uuid(); localStorage.setItem(key, value); }
      return value;
    } catch (_) { return uuid(); }
  }

  const visitorId = storedId('maztv_analytics_visitor');
  let sessionId;
  try {
    const last = Number(sessionStorage.getItem('maztv_analytics_last') || 0);
    sessionId = last && Date.now() - last < 30 * 60 * 1000
      ? sessionStorage.getItem('maztv_analytics_session') : null;
    if (!sessionId) {
      sessionId = uuid();
      sessionStorage.setItem('maztv_analytics_session', sessionId);
    }
    sessionStorage.setItem('maztv_analytics_last', String(Date.now()));
  } catch (_) { sessionId = uuid(); }

  function attribution() {
    try {
      const expiry = Number(localStorage.getItem('maztv_campaign_expiry') || 0);
      if (expiry > Date.now()) {
        const saved = JSON.parse(localStorage.getItem('maztv_campaign_attribution') || '{}');
        return {
          source: saved.utm_source || null,
          medium: saved.utm_medium || null,
          campaign: saved.utm_campaign || null
        };
      }
    } catch (_) {}
    return { source: null, medium: null, campaign: null };
  }

  function track(name, params) {
    if (!allowedEvents.has(name)) return;
    const eventParams = params || {};
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, Object.assign({
        page_location: window.location.href,
        page_title: document.title
      }, eventParams));
    }
    const sourceData = attribution();
    let referrerHost = null;
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname : null; } catch (_) {}
    const payload = {
      event_id: uuid(),
      event_name: name,
      occurred_at: new Date().toISOString(),
      visitor_id: visitorId,
      session_id: sessionId,
      source: sourceData.source,
      medium: sourceData.medium,
      campaign: sourceData.campaign,
      page_path: window.location.pathname + window.location.search,
      referrer_host: referrerHost,
      event_params: eventParams
    };
    try {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
        credentials: 'omit'
      }).catch(() => {});
    } catch (_) {}
    try { sessionStorage.setItem('maztv_analytics_last', String(Date.now())); } catch (_) {}
  }

  window.maztvTrack = track;
  track('page_view');

  window.addEventListener('click', function (event) {
    const target = event.target;
    if (!target || !target.closest) return;

    const heroTrial = target.closest('#hero-trial-button');
    if (heroTrial) track('trial_options_view', { link_text: (heroTrial.innerText || '').trim() });

    const trialButton = target.closest('#trial-button');
    if (trialButton) track('trial_form_open', { button_text: (trialButton.innerText || '').trim() });

    const anchor = target.closest('a[href]');
    if (!anchor) return;
    const rawHref = anchor.getAttribute('href') || '';
    const href = anchor.href || '';
    const linkText = (anchor.innerText || anchor.getAttribute('aria-label') || '').trim().slice(0, 100);
    if (/^mailto:/i.test(rawHref)) {
      track('email_click', { link_text: linkText });
    } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      track('whatsapp_click', { link_text: linkText });
    } else if (/^https?:\/\/(discord\.gg|discord\.com\/invite)\//i.test(href)) {
      track('discord_click', { link_text: linkText });
    } else if (/#plans(?:$|[?&])/i.test(rawHref)) {
      track('plans_cta_click', { link_text: linkText });
    } else if (/\/install\//i.test(rawHref)) {
      track('device_guide_click', { link_text: linkText });
    }
  }, true);

  document.addEventListener('focusin', function (event) {
    const field = event.target;
    if (!field || !field.closest || !field.closest('#trial-request-form')) return;
    if (window.__maztvTrialFormStarted) return;
    window.__maztvTrialFormStarted = true;
    track('trial_form_engaged', {
      field_id: field.id || '',
      form_id: 'trial-request-form'
    });
  }, true);
})();