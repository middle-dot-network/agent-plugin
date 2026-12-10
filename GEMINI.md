# middle.network Extension Context

You have access to the hosted **middle.network** MCP server (`https://mcp.middle.network/`) with 85 (84 read-only) tools for all-in-one Domain Health Checks, DNS (including RFC 8914 Extended DNS Errors, 100+ DNS filter blocklists, and BIND/Azure zone linting and migration pre-checks), email deliverability (SPF, DKIM, DMARC, BIMI, MTA-STS, TLS-RPT, DANE, live SMTP STARTTLS, DNSBL blacklists, DMARC RUA `.xml`/`.gz`/`.zip` reports, and SMTP TLS-RPT `.json`/`.gz`/`.zip` reports), live HTTP/TLS/Post-Quantum Cryptography (PQC) readiness and CycloneDX 1.6 CBOM/security headers/geoblock/global web speed/Favicon in Search/crawler/Web Bot Auth checks, global ping/traceroute/MTR/port/MTU probes, WHOIS/RDAP, BGP/ASN/RPKI, GeoIP, Certificate Transparency, X.509/PEM/CSR decoding, JA4/JA4+ fingerprints, User-Agent/bot lookup, offline `robots.txt` and RFC 9116 `security.txt` building/testing, and network calculators.

## Bundled Skills

Activate the matching skill in `skills/` whenever a user asks for a multi-step investigation or DevOps/DevSecOps/CI-CD pipeline audit:

- `diagnose-email-deliverability` - Full SPF, DKIM, DMARC, MX, BIMI, MTA-STS, TLS-RPT, blacklist, DNS blocklist, and bulk-sender audit with copy-paste DNS fixes.
- `audit-dns-migration` - Pre-cutover DNS, nameserver health, DNSSEC risk check, zone pre-check, BIND/Azure formatting, subdomain inventory, and global propagation verification.
- `troubleshoot-global-dns` - Diagnose regional DNS outages, Geo-DNS routing, resolver latency, RFC 8914 Extended DNS Error filtering, DNS blocklists, regional website speed, and HTTP geoblocking across global probes.
- `dmarc-report-triage` - Parse DMARC RUA and SMTP TLS-RPT reports and enrich failing source IPs with ASN, reverse DNS, WHOIS/RDAP, and DNSBL checks.
- `triage-email-headers` - Trace raw email `Received` hops and delays, verify SPF/DKIM/DMARC/ARC results, and detect spoofing.
- `domain-due-diligence` - Passive domain ownership, registration age, Certificate Transparency logs, subdomains, 100+ DNS blocklists, BGP/ASN, GeoIP, and log artifact triage.
- `audit-robots-and-crawlers` - Build, lint, and test `robots.txt` policies against search and AI crawlers (RFC 9309), inspect live crawler files and Google Search favicon crawlability, and verify bot User-Agents, IPs, and RFC 9421 Web Bot Auth.
- `audit-subdomains-and-takeovers` - DevSecOps subdomain inventory, shadow IT discovery, dangling CNAME takeover detection, and CI/CD decommission DNS hygiene.
- `pqc-launch-readiness` - Pre-launch Post-Quantum Cryptography (PQC) readiness gate: TLS 1.3 ML-KEM groups, ~1.5 KB ClientHello tolerance, IPv6/HTTP3 parity, MX STARTTLS, and CycloneDX 1.6 CBOM.
- `new-domain-launch-readiness` - Go/No-Go launch readiness audit for newly provisioned or acquired domains across DNS, email auth, TLS/PQC, security headers, SEO/favicon hygiene, global speed, and DNS blocklists.
- `ci-cd-release-verification` - Automated post-deploy CI/CD release verification, configuration drift diffs, global uptime and TTFB regression gates, redirect matrices, and DevSecOps security checks.

## Operating Guidelines

- If authentication fails, remind the user to configure `MIDDLE_NETWORK_API_KEY` with a free key from `https://middle.network/account/api-keys/` (`mn_live_...`), and test with `verify_api_key` (0 units).
- Call `list_probes` (0 units; supports optional `features` filter) before specifying custom `regions` on global tools (`health_check`, `domain_report`, `dns_propagation`, `dns_auth_vs_cache`, `dns_speed`, `http`, `web_speed`, `is_it_down`, `geoblock`, `pqc_readiness`, `ping`, `tcp_ping`, `traceroute`, `tcp_traceroute`, `mtr`, `port_check`, `mtu`). Locations use canonical `<iso2>-<city>` IDs (for example `au-sydney`, `gb-london`, `de-frankfurt`, `us-virginia`), country codes (`AU`, `GB`, `US`), continents (`@EU`, `@NA`, `@OC`, `@AS`, `@APAC`), or `all` (up to 256 selectors). Use `ipVersion` (`auto`, `ipv4`, `ipv6`) on `geoblock`, `http`, `web_speed`, `ping`, `tcp_ping`, and `port_check` for IPv4/IPv6-specific testing.
- Always lead with a clear plain-English summary before showing technical output and copy-paste DNS fixes.
