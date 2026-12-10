---
name: ci-cd-release-verification
description: >-
  Run outside-in post-deploy CI/CD release verification, configuration drift
  diffs, global website uptime and page speed / Time to First Byte (TTFB)
  regression checks, HTTP redirect matrix audits, HTTP security header
  (HSTS/CSP) and SSL/TLS or Post-Quantum Cryptography (PQC / ML-KEM / CBOM)
  gates, and port exposure checks after staging or production deployments. Use
  when wiring smoke tests, release gates, or scheduled DevSecOps monitors.
---

# CI/CD Release Verification & DevSecOps Pipeline Gates

Verify live production or staging releases from outside your cloud network after every deployment, compare against prior snapshots for unintended drift, and enforce clear security and performance gates using read-only tools on the `middle-network` MCP server.

## When to Use in DevOps, DevSecOps & CI/CD

- **Post-deploy smoke & regression gate:** Immediately after deploying web, API, CDN, ingress, or DNS changes, confirm global reachability, redirect integrity, TTFB/compression, and security headers from real worldwide probes.
- **Configuration drift detection:** Compare the newly deployed state against the previous known-good snapshot via `get_domain_drift` to catch accidental CSP drops, HSTS removal, certificate issuer swaps, or DNS record changes.
- **Nightly / scheduled DevSecOps posture checks:** Catch certificate expiry, unexpected open ports, newly added subdomains, hostile third-party scripts, or DNS blocklist hits between releases.

## Inputs to Confirm

- **Deployed domain or URL(s)** (required), for example `https://app.example.com/`.
- **Release scope** (optional): `web-deploy`, `cdn-or-tls-change`, `redirect-migration`, `dns-or-infra-change`, or `full-release`.
- **Target probe regions** (optional), for example `["au-sydney", "gb-london", "us-virginia"]` or `["@EU", "@NA", "@APAC"]`.
- **Redirect migration pairs** (optional) if verifying `old-url -> new-url` rules.

## Verification Workflow (Select by Release Scope)

1. **Establish probe locations (when checking specific regions):**
   - Call `list_probes` (0 units) to pick canonical `<iso2>-<city>` IDs, country codes, or continent selectors.
2. **Global availability, speed & regional access (every web/API deploy):**
   - `is_it_down` (`{ "url": "<url>", "regions": [...] }`) - confirm HTTP 2xx/3xx consensus worldwide with zero regional outages.
   - `web_speed` (`{ "url": "<url>", "regions": [...], "includeAssets": true, "ipVersion": "auto" }`) - check DNS/TCP/TLS/TTFB timings, CDN cache headers, compression, and heavy asset regressions (set `ipVersion: "ipv4"` or `"ipv6"` to isolate address-family issues; `http` also supports `ipVersion`).
   - If the deployment touches WAF, CDN geo-rules, or IPv6 routing, run `geoblock` (`{ "url": "<url>", "regions": [...], "ipVersion": "auto" }`) to ensure legitimate regions are not seeing unexpected 403/451/WAF challenges.
3. **Security, TLS & PQC regression gates (every production or edge change):**
   - `security_headers` (`{ "url": "<url>" }`) - verify HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and COOP/COEP did not regress.
   - `tls` (`{ "domain": "<domain>" }`) and `pqc_readiness` (`{ "domain": "<domain>", "includeMail": false }`) - confirm valid cert chain, expiry headroom, TLS 1.3, and hybrid ML-KEM continuity.
   - `hostile_check` (`{ "url": "<url>" }`) and `dns_blocklists` (`{ "domain": "<domain>" }`) - verify no malformed HTTP responses, hostile header/script signals, or blocklist hits.
4. **Redirects, crawler files & Search hygiene (web / CMS / static site releases):**
   - `redirects` (`{ "url": "<url>" }`) or `bulk_redirects` (`{ "text": "<urls_or_pairs>", "canonicalVariants": true }`) - catch redirect loops, 302s where 301/308 was expected, or broken canonical paths.
   - `crawler_files` (`{ "domain": "<domain>" }`) and `favicon` (`{ "url": "<url>" }`) - verify a deploy did not accidentally ship `Disallow: /` or break favicon/asset crawlability.
5. **Perimeter & drift verification (infra changes or full release):**
   - If firewall or ingress ports changed, run `port_check` (`{ "target": "<domain>", "ports": "80,443", "ipVersion": "auto" }`) to verify expected ports are open and unintended admin/DB ports stay closed (also supports `ipv4`/`ipv6`).
   - Run `health_check` (`{ "domain": "<domain>" }`) on major releases (versioned v2.0.0 0-to-100 rubric, defaults to nearest 3 probes), then call `get_domain_drift` (`{ "domain": "<domain>", "tool": "health-check" }`, 0 units) to diff the new release against the previous known-good snapshot and flag any `worse` regressions.

## Pipeline Gate Criteria & Output Format

1. **Release Gate Decision:**
   - **FAIL (Block / Roll Back):** Any regional outage, redirect loop, broken/expiring TLS cert, ClientHello PQC drop, accidental `Disallow: /`, threat DNS blocklist hit, hostile response, or critical security header removal.
   - **WARN (Promote with Follow-Up Ticket):** Non-blocking header/SEO/favicon warnings, elevated regional TTFB, missing PQC ML-KEM where previously absent, or minor drift changes.
   - **Promote (`OK`):** All scoped checks succeed with zero negative drift regressions.
2. **Check-by-Check Summary Table:** Tool run, status (`OK` / `WARN` / `FAIL`), primary metric or evidence, and a shareable report link only if the user asked to save one (`create_shared_report`).
3. **Drift Diff Highlights:** What moved (`better`, `worse`, `moved`) since the last baseline snapshot from `get_domain_drift`.
4. **Actionable Fixes:** Exact config, header, redirect, or DNS changes needed to clear any `FAIL` or `WARN` before promotion.
