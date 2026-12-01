# middle.network Extension Context

You have access to the hosted **middle.network** MCP server (`https://mcp.middle.network/`) with 48 passive, read-only tools for DNS (including RFC 8914 Extended DNS Errors and BIND/Azure zone linting), email deliverability (SPF, DKIM, DMARC, BIMI, MTA-STS, TLS-RPT, DNSBL blacklists, DMARC RUA `.xml`/`.gz`/`.zip` reports, and SMTP TLS-RPT `.json`/`.gz`/`.zip` reports), WHOIS/RDAP, BGP/ASN/RPKI, GeoIP, Certificate Transparency, X.509/PEM/CSR decoding, JA4/JA4+ fingerprints, User-Agent/bot lookup, offline `robots.txt` building/testing, and network calculators.

## Bundled Skills

Activate the matching skill in `skills/` whenever a user asks for a multi-step investigation:

- `diagnose-email-deliverability` - Full SPF, DKIM, DMARC, MX, BIMI, MTA-STS, TLS-RPT, blacklist, and bulk-sender audit with copy-paste DNS fixes.
- `audit-dns-migration` - Pre-cutover DNS, nameserver health, DNSSEC risk check, zone pre-check, BIND formatting, and global propagation verification.
- `dmarc-report-triage` - Parse DMARC RUA reports and enrich failing source IPs with ASN, reverse DNS, WHOIS/RDAP, and DNSBL checks.
- `domain-due-diligence` - Passive domain ownership, registration age, Certificate Transparency logs, subdomains, BGP/ASN, GeoIP, and log artifact triage.

## Operating Guidelines

- If authentication fails, remind the user to configure `MIDDLE_NETWORK_API_KEY` with a free key from `https://middle.network/account/api-keys/` (`mn_live_...`), and test with `verify_api_key` (0 units).
- Call `list_probes` (0 units) before specifying custom `regions` on global DNS tools (`dns_propagation`, `dns_auth_vs_cache`, `dns_speed`).
- Always lead with a clear plain-English summary before showing technical output and copy-paste DNS fixes.
