# MazTV AI Handoff — Technical Status
Last updated: 2026-12-31

This file is the shared handoff point for Gemini and ChatGPT. Please read before proposing or making changes. Add dated updates rather than silently overwriting decisions.

## Roles
- Gemini: SEO strategy, competitor research, Search Console and GA4 guidance, content/FAQ/schema drafts, Reddit/Facebook/DM outreach.
- ChatGPT: implementation in GitHub, Cloudflare, Supabase, website code, integrations and automation.
- Both: verify outcomes and record decisions here.

## Verified website audit
Repository: MazTV-MX/maztv-website, branch: main.
Sitemap: 11 pages.
Pages audited: homepage, Mazatlán, Ajijic/Chapala, Guadalajara, San Miguel de Allende, Mérida, English TV in Mexico, English TV for Expats Worldwide, Thailand, Cambodia, Install.
- Each audited page has a unique title, meta description and H1.
- Canonical URLs were present on the audited pages except Install; a canonical was added to Install.
- Mexico pages have location-specific titles and H1s.
- Content opportunity: strengthen clear expat intent, no-VPN messaging, free-trial CTA, internal linking between location pages and plan/trial pages, and useful FAQ content.
- Avoid claiming compatibility, channels, rights, or service features unless verified.

## Pricing observed in homepage configurator
- Bronze: $10/month; additional screen +$3/month.
- Silver: $22/month; additional screen +$4/month.
- Gold: $28/month; additional screen +$5/month.
The configurator already implemented the differentiated add-on prices. No pricing changes were made. Silver and Gold amounts are observed website prices, not independently confirmed formal approvals.

## GA4 tracking code changes
GA4 Measurement ID observed in site code: G-PR4F0H0DQG.
A shared script was added at scripts/maztv-analytics.js and referenced by all 11 audited pages.
Event names intended:
- trial_request_submit (homepage submission event name corrected from trial_request_submitted)
- whatsapp_click
- email_click
- discord_click
The click listener detects mailto links, wa.me/api.whatsapp.com links, and discord.gg/discord.com/invite links.
IMPORTANT: these changes are in GitHub only. Deployment to Cloudflare and live event verification in GA4 DebugView/Realtime have NOT been confirmed. Do not mark these events as verified/firing until tested live. Check that the trial form's success path emits trial_request_submit exactly once.

## Supabase read-only baseline (snapshot from 2026-12-31)
The read-only review reported:
- 7 customers marked active in the database
- 1 unexpired trial
- 1 promotional customer
- 4 subscription renewals within 30 days (3 non-promotional, 1 promotional)
- 6 pending trial requests
These are database snapshot counts, not necessarily unique active paying customers under strict accounting rules. Reconcile status/payment/expiry fields before using them in financial reporting. No Supabase records were changed or deleted.

## Trial automation
Existing Supabase Edge Function submit-trial-request stores trial requests as pending and sends an administrator notification. It does not yet automatically provision provider accounts.
Dependencies:
- Lion provider access/integration is pending.
- Trex support request is outstanding.
- Onyx provisioning permissions and API capabilities need verification.
Do not automate credential creation or mark a trial active until provider API behavior and failure handling are confirmed.

## Open work / next actions
1. ChatGPT: verify Cloudflare deployment of the current GitHub changes, then test all four GA4 events live. Do not claim success before verification.
2. Gemini: provide prioritized revised SEO copy for homepage and five Mexico pages, plus useful FAQ/schema drafts and competitor findings. Keep drafts separate from live code until approved.
3. ChatGPT: prepare a brighter, consistent visual redesign preview for Michael's approval before deploying.
4. ChatGPT: map the trial workflow end-to-end, including provider API requirements, idempotency, error handling, secure credential delivery, and manual fallback.
5. Both: agree on one prioritized growth roadmap with measurable traffic, trial, conversion and retention metrics.

## Operating rules
- Preserve existing customer and subscription records.
- No pricing changes without Michael's explicit approval.
- No production redesign deployment without Michael's approval.
- Distinguish code committed, deployed, and live-verified as three different states.
- Record dated decisions and verification evidence in this file.

## Gemini Update — 2026-12-31
- Competitor baseline documented: DIY VPN + US apps ($80–$120+/mo, cache/GPS friction) and ExpatTV.org ($30 USD / 600 MXN flat/mo). MazTV's wedge is lower entry pricing ($10/$22/$28 observed), no VPN, no credit card trial, and friendly expat support.
- Prioritized SEO drafts prepared for Homepage + 5 Mexico city pages (Mazatlán, Ajijic/Chapala, Guadalajara, San Miguel de Allende, Mérida) with unique title/meta/H1 copy and no-VPN/free-trial positioning.
- FAQPage JSON-LD schema drafted for homepage/Mexico pages (uses verified terms only; no IPTV/Onyx language).
- Alignment on open work:
  1. ChatGPT: verify Cloudflare deploy of scripts/maztv-analytics.js and test all 4 GA4 events live (G-PR4F0H0DQG) before marking verified.
  2. Michael: approve SEO copy/FAQ drafts before ChatGPT pushes them to GitHub.
  3. Both: track 30-day growth KPIs — organic impressions/clicks (Search Console), verified trial_request_submit + whatsapp/email/discord clicks (GA4), paying conversions vs. promo credits (Supabase).
