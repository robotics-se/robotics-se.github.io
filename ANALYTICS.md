# GoatCounter maintenance

The public endpoint is `https://patriziopelliccione.goatcounter.com/count`.
No account secret is present or needed. No other analytics provider was found.

## Configuration and loading

`src/data/site.json` → `analytics.enabled`, `endpoint`, `campaigns` is the source configuration.
Set `enabled` to `false` and rebuild to disable tracking. The shared layout in
`scripts/build.mjs` uses `src/content/analytics.mjs`. It includes one local loader
only for `DEPLOY_ENV=production`, `SITE_URL=https://robotics-se.github.io` and the root base path `/`.
`public/assets/analytics.js` additionally requires HTTPS, the exact production host,
a matching canonical/current path (excluding relocated same-host previews),
and a non-WebDriver browser before loading `https://gc.zgo.at/count.js` asynchronously.
No local or preview collector requests are enabled. No package or proxy is used.

The vendor's automatic pageview and event bindings are disabled. The loader sends
one pageview after the vendor loads and the document becomes visible. Optional
failures never prevent the underlying links, filters, navigation or downloads.
No content security policy was found in the publishing repository. If adding one,
allow only `https://gc.zgo.at` for script-src and
`https://patriziopelliccione.goatcounter.com` for connect-src and the img-src fallback,
alongside the site's own necessary sources. Do not add a blanket HTTPS allowance.

## Query privacy and campaign attribution

The current collector (inspected 13 December 2026) sends `location.search` as `q`
independently of its canonical `p` path. Its documented API has no `q` callback.
Therefore the loader skips **all** collection on URLs containing any unapproved
query key or value. It checks again before every event and delayed pageview;
this also protects search/filter URLs written using history.replaceState.
No URL is rewritten and the vendor is unmodified. Referrers are reduced to origin.

The only initially approved labels are `utm_source=setup_test` and
`utm_campaign=analytics_check`. Test with:
https://robotics-se.github.io/?utm_source=setup_test&utm_campaign=analytics_check

Add intended outreach labels to the `campaigns` configuration before distributing
those links, then rebuild. Use non-personal public campaign codes. Do not allow
free-text source values, emails, individual recipients, or search/filter keys.
Campaign attribution remains in the vendor's `q`; `p` remains the canonical path,
so campaign URLs do not become separate page identities. Unapproved campaigns are
not measured. Do not broadly allow `utm_*` values to bypass the privacy guard.

## Events (interest, not completion)

- `resource-source/<resource-id>/<publication-id>`: existing resource/repository/material links; RoboMAX uses `resource-source/robomax-exemplars/pp220`.
- `bibtex-click/<publication-id>` or `bibtex-click/library`: BibTeX link activation, not confirmed download.
- `contribution-click/contribute`: opening the existing contribution route, not a submitted contribution.
- `citation-copy/<publication-id>`: emitted only after clipboard.writeText resolves successfully. Neither citation text nor clipboard contents are transmitted.

Attributes are generated for existing links; click/auxclick handling is delegated,
so filtering or newly inserted attributed controls do not need rebinding. The
successful-copy signal comes from the existing citation handler. No form values
or external destination query strings are used in event identifiers. Clicks made
before the collector finishes loading are not queued or replayed.

## Release and account checks

Use the existing build and link validation. Run `node scripts/check-analytics.mjs`
against the release; optionally supply a freshly downloaded upstream count.js as
the second argument to inspect actual serialized payloads in an isolated VM with
an intercepted sendBeacon (no network or local collection).

After the normal production deployment, use a browser permitting the collector:
inspect an ordinary visit, the setup-test URL and each event in the Network panel.
Check `p`, `q`, `r` and `e`; searches and unapproved query values must produce no
collector request. Then check the account dashboard separately. Emission of a
request does not prove dashboard ingestion.

Keep **individual pageviews disabled** in the account. Client code cannot verify
or enforce that setting. Also review account retention, enabled dimensions and
owner IP/browser exclusions. Do not enable owner exclusion until the initial visit
has appeared. The documented `#toggle-goatcounter` control stores `skipgc` locally.
No dashboard setting has been inspected or changed by this implementation.

References: https://www.goatcounter.com/help/js,
https://www.goatcounter.com/help/campaigns,
https://www.goatcounter.com/help/privacy,
https://www.goatcounter.com/help/skip-dev.
