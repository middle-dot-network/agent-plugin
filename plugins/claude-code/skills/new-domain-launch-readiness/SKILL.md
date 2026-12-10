---
name: new-domain-launch-readiness
description: >-
  Run a Go/No-Go launch readiness Domain Health Check on a newly provisioned,
  acquired, or re-launched domain across DNS, DNSSEC, email authentication
  (MX/SPF/DKIM/DMARC/MTA-STS), SSL/TLS and Post-Quantum Cryptography (PQC /
  ML-KEM / CBOM) readiness, HTTP security headers (HSTS/CSP), canonical
  redirects, SEO / Open Graph metadata, crawler files (robots.txt/llms.txt),
  Google Search favicon eligibility, global speed (TTFB), and 100+ DNS
  blocklists. Use before domain go-live, brand launches, or client onboarding.
---

# New Domain Launch & Go-Live Readiness Check

Validate a newly provisioned or newly acquired domain from the outside in before announcing it publicly, routing customer traffic, or sending transactional email using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## When to Use in DevOps, DevSecOps & CI/CD

- **New product or brand domain launch:** Catch common launch-day breakages before DNS announcement (missing apex-to-www or HTTP-to-HTTPS redirects, staging `Disallow: /` left in `robots.txt`, blocked favicon assets, missing SPF/DKIM/DMARC, or weak security headers).
- **Newly acquired or re-registered domain vetting:** Check whether a previously owned domain carries leftover malware/phishing listings on 100+ DNS blocklists, spam RBL hits, stale Certificate Transparency history, or registrar lock gaps.
- **Client onboarding & drift baseline:** Capture an initial scored Domain Health Check snapshot so `get_domain_drift` can track every future configuration change.

## Inputs to Confirm

- **Domain** (required), for example `newbrand.example`.
- **Will this domain send email?** (yes / no / defensive parked-domain policy `-all` + `p=reject`).
- **Expected canonical URL** (for example `https://newbrand.example/` or `https://www.newbrand.example/`).
- **Target customer regions** (optional, for global speed and reachability validation).

## Go-Live Verification Workflow

1. **Run the scored all-in-one baseline:**
   - Call `health_check` (`{ "domain": "<domain>" }`) to evaluate DNS, email authentication, website HTTP/redirects/security headers, TLS, network routing/ASN, and WHOIS/ownership in one scored pass (0 to 100). If the user wants a saved baseline to share, call `create_shared_report` with `{ "tool": "health_check", "input": { "domain": "<domain>" } }`.
2. **Screen inherited reputation & registration hygiene:**
   - Run `dns_blocklists` (`{ "domain": "<domain>" }`) to check 100+ DNS threat, phishing, malware, and risk blocklists (essential for newly acquired domains).
   - Confirm registrar lock (`clientTransferProhibited`), expiry window, and authoritative nameserver health from `health_check` (or run `whois` and `dns_health` if narrowing scope).
3. **Verify cryptography & transport readiness:**
   - Run `pqc_readiness` (`{ "domain": "<domain>", "includeMail": true }`) to confirm TLS 1.3 hybrid ML-KEM readiness, ~1.5 KB ClientHello tolerance, and mail STARTTLS posture ahead of launch.
4. **Verify canonical redirects, crawler files, SEO & Search favicon:**
   - Run `bulk_redirects` (`{ "text": "<domain>", "canonicalVariants": true }`) to verify all four `http`/`https` x apex/`www` variants converge cleanly in a single hop to the intended canonical URL without loops.
   - Run `crawler_files` (`{ "domain": "<domain>" }`) to make sure no staging `Disallow: /` rule was left behind and that `Sitemap:` and `llms.txt` are valid.
   - Run `favicon` (`{ "url": "https://<domain>/" }`) to confirm Google Search icon eligibility (48px multiples or square SVG) and `Googlebot-Image` crawlability.
   - Run `meta_links` (`{ "url": "https://<domain>/" }`) and `sitemap` (`{ "url": "https://<domain>/" }`) to catch broken links, missing social preview cards, or invalid XML sitemaps before sharing launch links.
5. **Check global reachability & launch speed:**
   - Call `list_probes` (0 units) if targeting specific markets, then run `web_speed` (`{ "url": "https://<domain>/", "regions": [...] }`) to verify global TTFB, compression, CDN caching headers, and heavy assets.
6. **Confirm email posture (active sender vs non-sending domain):**
   - If sending email, run `email_score` and `bulk_sender` to verify SPF, DKIM, DMARC, MX, MTA-STS, and TLS-RPT.
   - If the domain will **not** send email, verify defensive anti-spoofing records exist (`v=spf1 -all`, `v=DMARC1; p=reject;`, and null MX `0 .`) and offer exact records via `email_generators` if missing.

## Go / No-Go Output Format

1. **Launch Verdict (`GO`, `GO WITH WARNINGS`, or `NO-GO`):** Overall Domain Health Check score (`0-100`), the shareable report link if one was saved, and explicit list of launch blockers.
2. **Readiness Scorecard:** Status (`PASS` / `WARN` / `FAIL`) across DNS & DNSSEC, Email Auth (or Defensive Non-Sender Controls), TLS & PQC Readiness, HTTP Security Headers & Canonical Redirects, Crawler/Favicon/SEO Hygiene, Global Speed, and Blocklist Reputation.
3. **Copy-Paste Launch Fixes:** Exact DNS records, HTTP headers, redirect rules, or `robots.txt` corrections ordered by priority before Go-Live.
4. **Drift Baseline Note:** Note that this baseline snapshot can now be compared after future deploys using `get_domain_drift`.
