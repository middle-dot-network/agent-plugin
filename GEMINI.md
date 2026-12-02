# middle.network Extension Context

You have access to the hosted **middle.network** MCP server (`https://mcp.middle.network/`) with 80 read-only tools for all-in-one Domain Health Checks, DNS (including RFC 8914 Extended DNS Errors and BIND/Azure zone linting), email deliverability (SPF, DKIM, DMARC, BIMI, MTA-STS, TLS-RPT, DANE, live SMTP STARTTLS, DNSBL blacklists, DMARC RUA `.xml`/`.gz`/`.zip` reports, and SMTP TLS-RPT `.json`/`.gz`/`.zip` reports), live HTTP/TLS/security headers/geoblock/crawler/Web Bot Auth checks, global ping/traceroute/MTR/port/MTU probes, WHOIS/RDAP, BGP/ASN/RPKI, GeoIP, Certificate Transparency, X.509/PEM/CSR decoding, JA4/JA4+ fingerprints, User-Agent/bot lookup, offline `robots.txt` building/testing, and network calculators.

## Bundled Skills

Activate the matching skill in `skills/` whenever a user asks for a multi-step investigation:

- `diagnose-email-deliverability` - Full SPF, DKIM, DMARC, MX, BIMI, MTA-STS, TLS-RPT, blacklist, and bulk-sender audit with copy-paste DNS fixes.
- `audit-dns-migration` - Pre-cutover DNS, nameserver health, DNSSEC risk check, zone pre-check, BIND/Azure formatting, and global propagation verification.
- `troubleshoot-global-dns` - Diagnose regional DNS outages, Geo-DNS routing, resolver latency, RFC 8914 Extended DNS Error filtering, and HTTP geoblocking across global probes.
- `dmarc-report-triage` - Parse DMARC RUA and SMTP TLS-RPT reports and enrich failing source IPs with ASN, reverse DNS, WHOIS/RDAP, and DNSBL checks.
- `triage-email-headers` - Trace raw email `Received` hops and delays, verify SPF/DKIM/DMARC/ARC results, and detect spoofing.
- `domain-due-diligence` - Passive domain ownership, registration age, Certificate Transparency logs, subdomains, BGP/ASN, GeoIP, and log artifact triage.
- `audit-robots-and-crawlers` - Build, lint, and test `robots.txt` policies against search and AI crawlers (RFC 9309), inspect live crawler files, and verify bot User-Agents, IPs, and RFC 9421 Web Bot Auth.

## Operating Guidelines

- If authentication fails, remind the user to configure `MIDDLE_NETWORK_API_KEY` with a free key from `https://middle.network/account/api-keys/` (`mn_live_...`), and test with `verify_api_key` (0 units).
- Call `list_probes` (0 units; supports optional `features` filter) before specifying custom `regions` on global tools (`dns_propagation`, `dns_auth_vs_cache`, `dns_speed`, `http`, `is_it_down`, `geoblock`, `ping`, `tcp_ping`, `traceroute`, `tcp_traceroute`, `mtr`, `port_check`, `mtu`). Locations use canonical `<iso2>-<city>` IDs (for example `au-sydney`, `gb-london`, `de-frankfurt`, `us-virginia`), country codes (`AU`, `GB`, `US`), continents (`@EU`, `@NA`, `@OC`, `@AS`, `@APAC`), or `all`.
- Always lead with a clear plain-English summary before showing technical output and copy-paste DNS fixes.
