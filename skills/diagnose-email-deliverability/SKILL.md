---
name: diagnose-email-deliverability
description: >-
  Diagnose why emails from a domain land in spam or junk, bounce, or fail
  authentication. Use when a user asks to audit email deliverability, Mail
  Exchange (MX), Sender Policy Framework (SPF), DomainKeys Identified Mail
  (DKIM), Domain-based Message Authentication (DMARC), Brand Indicators for
  Message Identification (BIMI), Mail Transfer Agent Strict Transport Security
  (MTA-STS), SMTP TLS Reporting (TLS-RPT), DANE/TLSA, SMTP STARTTLS, spam
  blacklists (DNSBL/RBL), Gmail/Yahoo/Outlook bulk sender compliance, or
  generate fixed DNS TXT records.
---

# Diagnose Email Deliverability

Run a passive, read-only email authentication and reputation audit using the `middle-network` MCP server (`https://mcp.middle.network/`), then return plain-English root causes and prioritized copy-paste DNS fixes.

## Inputs to Confirm

- **Domain** (required), for example `example.com`.
- **DKIM selector(s)** (optional), for example `google`, `selector1`, `s1`, `k1`. If the user did not supply a selector, still run `dkim` (which checks common selectors) and mention if a custom selector should be provided.
- **Sending IP(s)** (optional) if the user reports bounces from a specific mail server IP.

## Diagnostic Workflow

Call these `middle-network` MCP tools in parallel where independent:

1. **Overall baseline:** Run `email_score` with `{ "domain": "<domain>" }` (include `selector` if provided).
2. **Core authentication & routing:**
   - `mx` (`{ "domain": "<domain>" }`) - verify MX hostnames resolve cleanly to A/AAAA records and identify the mail provider.
   - `spf` (`{ "domain": "<domain>" }`) - check syntax, nested includes, and RFC 7208 10-DNS-lookup limit.
   - `dkim` (`{ "domain": "<domain>", "selector": "<selector>" }`) - verify key presence, RSA/Ed25519 strength, and CNAME targets.
   - `dmarc` (`{ "domain": "<domain>" }`) - check policy (`p=none`/`quarantine`/`reject`), alignment (`adkim`/`aspf`), `pct`, and `rua`/`ruf` addresses.
3. **Transport security & brand trust:**
   - `mta_sts` (`{ "domain": "<domain>" }`) - verify `_mta-sts` TXT record and HTTPS policy file (`enforce`/`testing`).
   - `tls_rpt` (`{ "domain": "<domain>" }`) - verify `_smtp._tls` reporting TXT record. If the user also attaches an SMTP TLS-RPT report (`.json`, `.json.gz`, `.gz`, or `.zip`), run `tls_rpt_reports` to inspect TLS session pass/fail totals and MTA-STS/DANE failure codes.
   - `bimi` (`{ "domain": "<domain>" }`) - check `default._bimi` SVG Tiny PS logo and VMC/CMC mark certificate if applicable.
4. **Reputation & provider rules:**
   - `blacklist` (`{ "target": "<domain>" }`) - check email spam RBLs/DNSBLs, and run again for any sending IP provided by the user.
   - `dns_blocklists` (`{ "domain": "<domain>" }`) - check the domain and its CNAME targets against 100+ DNS filter and threat blocklists (catches domains blocked by corporate/ISP DNS filters even when mail RBLs look clean).
   - `bulk_sender` (`{ "domain": "<domain>" }`) - check Gmail, Yahoo, and Outlook bulk sender compliance.
   - Optional future-proofing: run `pqc_readiness` (`{ "domain": "<domain>", "includeMail": true }`) if the user wants to check post-quantum TLS readiness on their primary MX `STARTTLS` servers.
5. **Generate ready-to-paste fixes:**
   - Whenever SPF, DMARC, DKIM, BIMI, or MTA-STS is missing or broken, call `email_generators` to produce syntactically valid DNS TXT records tailored to the findings (for missing TLS-RPT, draft the `_smtp._tls` TXT record directly as `v=TLSRPTv1; rua=mailto:tls-rpt@<domain>`).

## Output Format

1. **Executive Summary (Plain English):** Overall email score (`0-100`), top blocking issues causing spam placement or rejection, and whether the domain or sending IP is listed on any DNSBL.
2. **Protocol Breakdown Table:** Status (`PASS` / `WARN` / `FAIL`) for MX, SPF, DKIM, DMARC, MTA-STS, TLS-RPT, BIMI, Blacklists, and Bulk Sender rules.
3. **Prioritized Copy-Paste DNS Fixes:** Group into **Fix Immediately** (blocks delivery), **Harden Next** (improves inbox placement), and **Optional Enhancements** (BIMI/MTA-STS). Include exact record Host/Name, Type, Value, and recommended TTL.
4. **Verification Note:** Remind the user that after publishing DNS updates, they can re-run `dns_propagation` or `email_score` to confirm the fix is live worldwide.
