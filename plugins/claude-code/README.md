# middle.network Plugin for Claude Code

Connect Claude Code to the hosted **[middle.network](https://middle.network/)** MCP server (`https://mcp.middle.network/`) for **80 read-only DNS, email authentication, HTTP/TLS, website, bot verification, ping/traceroute/MTR, WHOIS/RDAP, BGP/ASN, GeoIP, Certificate Transparency, and network decoder tools**, plus **7 diagnostic skills**.

- **Remote MCP Endpoint:** `https://mcp.middle.network/` (Streamable HTTP, no local runtime required)
- **Free API Key:** [middle.network/account/api-keys/](https://middle.network/account/api-keys/) (`mn_live_...`)
- **MCP Documentation:** [middle.network/developers/mcp/](https://middle.network/developers/mcp/)
- **Privacy Policy:** [middle.network/privacy/](https://middle.network/privacy/)
- **Terms of Service:** [middle.network/terms/](https://middle.network/terms/)

## Setup

Install directly from GitHub in Claude Code:

```text
/plugin install middle-network --marketplace middle-dot-network/agent-plugin
```

When you install this plugin, Claude Code prompts you for your **middle.network API Key** (stored securely as a sensitive plugin option). Create a free key at [middle.network/account/api-keys/](https://middle.network/account/api-keys/).

## Included Skills (7)

- `diagnose-email-deliverability` - Audit SPF, DKIM, DMARC, MX, BIMI, MTA-STS, TLS-RPT, blacklists, and bulk sender rules with prioritized copy-paste DNS fixes.
- `audit-dns-migration` - Pre-cutover DNS, nameserver health, DNSSEC risk check, new nameserver diff, BIND/Azure zone lint, and global propagation verification.
- `troubleshoot-global-dns` - Diagnose regional DNS outages, Geo-DNS routing splits, slow resolvers, RFC 8914 Extended DNS Error filtering, and HTTP geoblocking across global probes.
- `dmarc-report-triage` - Parse DMARC RUA (`.xml`/`.gz`/`.zip`) and SMTP TLS-RPT (`.json`/`.gz`/`.zip`) reports and enrich failing source IPs with ASN, reverse DNS, WHOIS/RDAP, and DNSBL checks.
- `triage-email-headers` - Trace raw email `Received` hops and delays, verify SPF/DKIM/DMARC/ARC results, and enrich originating IPs to detect spoofing.
- `domain-due-diligence` - Passive vendor/domain vetting (WHOIS/RDAP, domain age, Certificate Transparency logs, subdomains, BGP/ASN, GeoIP) and log artifact triage (IP, User-Agent, JA4, PEM).
- `audit-robots-and-crawlers` - Build, lint, and test `robots.txt` policies against search and AI crawlers (RFC 9309) and verify bot User-Agents and IPs from server logs.

## License

MIT - Copyright (c) 2026 Middle Enterprises Pty Ltd (ABN 88 633 909 412, Australia). See [LICENSE.md](./LICENSE.md).
