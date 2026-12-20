# middle.network Plugin for Claude Code

Connect Claude Code to the hosted **[middle.network](https://middle.network/)** MCP server (`https://mcp.middle.network/`) for **86 tools (85 read-only diagnostics plus on-request `create_shared_report`) for Domain Name System (DNS/DNSSEC), email deliverability (SPF/DKIM/DMARC/BIMI/MTA-STS/TLS-RPT/DANE/SMTP/DNSBL blacklists/disposable burner detection), SSL/TLS & Post-Quantum Cryptography (PQC / quantum-safe ML-KEM / CycloneDX 1.6 CBOM), website uptime, geo-blocking, TTFB speed, security headers (HSTS/CSP), bot verification, ping/traceroute/MTR/Path MTU, WHOIS/RDAP, BGP/ASN/RPKI, GeoIP, Certificate Transparency, and CIDR/Punycode/JWT network decoders**, plus **11 diagnostic and DevSecOps skills**.

- **Remote MCP Endpoint:** `https://mcp.middle.network/` (Streamable HTTP, no local runtime required)
- **Free API Key:** [middle.network/account/api-keys/](https://middle.network/account/api-keys/) (`mn_live_...`)
- **MCP Documentation:** [middle.network/developers/mcp/](https://middle.network/developers/mcp/)
- **Privacy Policy:** [middle.network/privacy/](https://middle.network/privacy/)
- **Terms of Service:** [middle.network/terms/](https://middle.network/terms/)

## Setup

Install directly from GitHub in your terminal (bash, zsh, or PowerShell):

```bash
claude plugin install middle-network --marketplace middle-dot-network/agent-plugin
```

Or run these slash commands **inside** an interactive Claude Code session:

```text
/plugin marketplace add middle-dot-network/agent-plugin
/plugin install middle-network@middle-network
```

Configure your **middle.network API Key** (stored securely as a sensitive `userConfig` option) either during install (`--config api_key=YOUR_API_KEY`), from your terminal (`claude plugin configure middle-network`), or interactively via `/plugin configure`. Create a free key at [middle.network/account/api-keys/](https://middle.network/account/api-keys/).

## Included Skills (11)

- `diagnose-email-deliverability` - Audit SPF, DKIM, DMARC, MX, BIMI, MTA-STS, TLS-RPT, blacklists, DNS blocklists, and bulk sender rules with prioritized copy-paste DNS fixes.
- `audit-dns-migration` - Pre-cutover DNS, nameserver health, DNSSEC risk check, new nameserver diff, BIND/Azure zone lint, subdomain inventory, and global propagation verification.
- `troubleshoot-global-dns` - Diagnose regional DNS outages, Geo-DNS routing splits, slow resolvers, RFC 8914 Extended DNS Error filtering, DNS blocklists, regional website speed, and HTTP geoblocking across global probes.
- `dmarc-report-triage` - Parse DMARC RUA (`.xml`/`.gz`/`.zip`) and SMTP TLS-RPT (`.json`/`.gz`/`.zip`) reports and enrich failing source IPs with ASN, reverse DNS, WHOIS/RDAP, and DNSBL checks.
- `triage-email-headers` - Trace raw email `Received` hops and delays, verify SPF/DKIM/DMARC/ARC results, and enrich originating IPs to detect spoofing.
- `domain-due-diligence` - Passive vendor/domain vetting (WHOIS/RDAP, domain age, Certificate Transparency logs, subdomains, 100+ DNS blocklists, BGP/ASN, GeoIP) and log artifact triage (IP, User-Agent, JA4, PEM).
- `audit-robots-and-crawlers` - Build, lint, and test `robots.txt` policies against search and AI crawlers (RFC 9309), inspect Google Search favicon crawlability, and verify bot User-Agents and IPs from server logs.
- `audit-subdomains-and-takeovers` - DevSecOps subdomain inventory, shadow IT discovery, dangling CNAME takeover detection, and CI/CD decommission DNS hygiene.
- `pqc-launch-readiness` - Pre-launch Post-Quantum Cryptography (PQC) readiness gate covering TLS 1.3 ML-KEM negotiation, ~1.5 KB ClientHello tolerance, IPv6/HTTP3 parity, MX STARTTLS, and CycloneDX 1.6 CBOM export.
- `new-domain-launch-readiness` - Go/No-Go launch audit for newly provisioned or acquired domains across DNS, email auth, TLS/PQC, security headers, crawler/favicon hygiene, global speed, and DNS blocklists.
- `ci-cd-release-verification` - Post-deploy CI/CD release verification, configuration drift diffs, global uptime and TTFB regression gates, redirect matrices, and DevSecOps security checks.

## License

MIT - Copyright (c) 2026 Middle Enterprises Pty Ltd (ABN 88 633 909 412, Australia). See [LICENSE.md](./LICENSE.md).
