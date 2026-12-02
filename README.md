# middle.network Agent Plugin & Skills

[![middle.network MCP connector - tool definition quality and endpoint health on Glama](https://glama.ai/mcp/connectors/network.middle.mcp/middlenetwork/badges/score.svg)](https://glama.ai/mcp/connectors/network.middle.mcp/middlenetwork)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.middle--dot--network%2Fmcp-222934)](https://registry.modelcontextprotocol.io/v0.1/servers?search=middle-dot-network)
[![Validate](https://github.com/middle-dot-network/agent-plugin/actions/workflows/validate.yml/badge.svg)](https://github.com/middle-dot-network/agent-plugin/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE.md)

Official multi-platform agent plugin and portable **Agent Skills** (`agentskills.io`) bundle for **[middle.network](https://middle.network/)** - connecting **Claude Code**, **Google Antigravity**, **Gemini CLI**, **Cursor**, **ChatGPT**, **Codex**, and any MCP-compatible coding agent to **80 read-only DNS, email authentication, HTTP/TLS, website, bot verification, ping/traceroute/MTR, WHOIS/RDAP, BGP/ASN, GeoIP, Certificate Transparency, and network decoder tools** over Streamable HTTP (`https://mcp.middle.network/` for API keys and `https://mcp.middle.network/oauth/mcp` for OAuth 2.1).

- **Remote MCP Endpoint (API Key):** `https://mcp.middle.network/` (zero local runtime or Docker needed)
- **Remote MCP Endpoint (OAuth 2.1 + PKCE):** `https://mcp.middle.network/oauth/mcp` (ChatGPT, Codex, Claude.ai Connectors)
- **Free API Key:** [middle.network/account/api-keys/](https://middle.network/account/api-keys/) (`mn_live_...`)
- **MCP Documentation:** [middle.network/developers/mcp/](https://middle.network/developers/mcp/)
- **MCP Registry Repo:** [middle-dot-network/mcp](https://github.com/middle-dot-network/mcp)

## What Is Included

### 1. Remote MCP Server (`https://mcp.middle.network/` & `/oauth/mcp`)
Pre-configured for every platform (`mcp.json`, `.mcp.json`, `mcp_config.json`, `gemini-extension.json`) with all 80 read-only tools (`readOnlyHint: true`, `destructiveHint: false`):
- **All-In-One Audits:** `health_check` (0-100 domain health score + shareable report), `domain_report`
- **DNS & Propagation (with RFC 8914 Extended DNS Errors):** `dns_lookup`, `dns_record`, `dns_propagation`, `reverse_dns`, `dnssec`, `dns_health`, `dns_auth_vs_cache`, `dns_speed`, `subdomains`, `zone_precheck`, `zone_format` (BIND & Azure DNS text/file)
- **Email Auth, Mail Servers & Reports:** `mx`, `spf`, `dkim`, `dmarc`, `bimi`, `mta_sts`, `tls_rpt`, `dane`, `smtp`, `blacklist` (DNSBL/RBL), `email_headers`, `bulk_sender`, `email_score`, `email_generators`, `dmarc_reports` (`.xml`/`.gz`/`.zip`), `tls_rpt_reports` (`.json`/`.json.gz`/`.gz`/`.zip`)
- **Website, HTTP, Security & Bot Verification:** `http`, `redirects`, `bulk_redirects`, `security_headers`, `hostile_check`, `is_it_down`, `geoblock`, `web_speed`, `protocols`, `tech_detect`, `web_bot_auth`, `bot_operator`, `user_agent`, `crawler_files`, `robots_builder`, `sitemap`, `meta_links`
- **SSL/TLS & Fingerprints:** `tls`, `ct_logs`, `cert_decoder` (X.509/PEM/CSR), `ja4` (JA4/JA4+)
- **Global Network Probes & Connectivity:** `ping`, `tcp_ping`, `traceroute`, `tcp_traceroute`, `mtr`, `port_check`, `port_scan`, `mtu`
- **BGP/ASN, WHOIS/RDAP & GeoIP:** `asn` (BGP/RPKI/IXP), `whois`, `whois_ip`, `domain_age`, `domain_available`, `geoip`, `reverse_ip`, `bulk_ip`, `my_ip`
- **Calculators & Decoders:** `subnet` (CIDR), `ip_convert`, `punycode` (IDN), `mac_vendor` (IEEE OUI), `mac_ipv6` (EUI-64), `encoders` (Base64/URL/Hex/JWT), `time_convert`
- **Meta & Discovery Tools (0 units):** `list_probes` (global probe locations using canonical `<iso2>-<city>` IDs, country/continent shortcuts, and `features` filter), `verify_api_key`, `get_shared_report`, `get_domain_drift`, `get_asn_parts`, `get_service_status`

### 2. Seven Portable Agent Skills (`skills/*/SKILL.md`)

| Skill | Purpose | Key Tools Used |
| :--- | :--- | :--- |
| [`diagnose-email-deliverability`](./skills/diagnose-email-deliverability/SKILL.md) | Audit why mail lands in spam or fails auth, and generate prioritized copy-paste DNS fixes | `email_score`, `spf`, `dkim`, `dmarc`, `mx`, `mta_sts`, `tls_rpt`, `tls_rpt_reports`, `bimi`, `blacklist`, `bulk_sender`, `email_generators` |
| [`audit-dns-migration`](./skills/audit-dns-migration/SKILL.md) | Pre-cutover DNS, DNSSEC safety check, new nameserver diff, BIND/Azure zone lint, and global propagation check | `dns_lookup`, `dns_health`, `dnssec`, `zone_precheck`, `zone_format`, `list_probes`, `dns_propagation`, `dns_auth_vs_cache` |
| [`troubleshoot-global-dns`](./skills/troubleshoot-global-dns/SKILL.md) | Diagnose regional DNS outages, Geo-DNS/CDN routing splits, slow resolvers, RFC 8914 EDE filtering, and HTTP geoblocking across global probes | `list_probes`, `dns_propagation`, `dns_auth_vs_cache`, `dns_speed`, `dns_health`, `dnssec`, `geoblock`, `is_it_down`, `geoip`, `asn` |
| [`dmarc-report-triage`](./skills/dmarc-report-triage/SKILL.md) | Parse DMARC RUA (`.xml`/`.gz`/`.zip`) and SMTP TLS-RPT (`.json`/`.gz`/`.zip`) reports and enrich failing IPs with ASN, rDNS, WHOIS, and DNSBL checks | `dmarc_reports`, `tls_rpt_reports`, `dmarc`, `spf`, `dkim`, `bulk_ip`, `asn`, `reverse_dns`, `whois_ip`, `blacklist` |
| [`triage-email-headers`](./skills/triage-email-headers/SKILL.md) | Trace raw email `Received` hops and delays, verify SPF/DKIM/DMARC/ARC results, and enrich originating IPs to detect spoofing | `email_headers`, `spf`, `dkim`, `dmarc`, `asn`, `whois_ip`, `geoip`, `reverse_dns`, `blacklist`, `time_convert` |
| [`domain-due-diligence`](./skills/domain-due-diligence/SKILL.md) | Passive vendor/domain vetting, look-alike/phishing checks, and IP/User-Agent/JA4/PEM log triage | `whois`, `domain_age`, `punycode`, `ct_logs`, `subdomains`, `asn`, `whois_ip`, `geoip`, `blacklist`, `ja4`, `cert_decoder` |
| [`audit-robots-and-crawlers`](./skills/audit-robots-and-crawlers/SKILL.md) | Build, lint, and test `robots.txt` policies against search and AI crawlers (RFC 9309), inspect live crawler files, and verify bot UAs/IPs/Web Bot Auth | `robots_builder`, `crawler_files`, `user_agent`, `bot_operator`, `web_bot_auth`, `reverse_dns`, `asn`, `whois_ip` |

## Installation

First, create a free API key at [middle.network/account/api-keys/](https://middle.network/account/api-keys/) (`mn_live_...`) and export it in your shell:

```bash
export MIDDLE_NETWORK_API_KEY="mn_live_your_key_here"
```

### Claude Code

Add the marketplace and install the plugin directly from GitHub:

```text
/plugin marketplace add middle-dot-network/agent-plugin
/plugin install middle-network@middle-network
```

### Gemini CLI

Gemini CLI will prompt for your `MIDDLE_NETWORK_API_KEY` and store it securely in your system keychain:

```bash
gemini extensions install https://github.com/middle-dot-network/agent-plugin
```

### Google Antigravity

Install from GitHub with the Antigravity CLI, or clone this repository into `~/.gemini/config/plugins/middle-network/` (or your workspace `.agents/plugins/middle-network/`):

```bash
agy plugin install https://github.com/middle-dot-network/agent-plugin
```

### ChatGPT & Codex (Agent Plugins 1.0)

Add this repository as a Codex plugin marketplace:

```bash
codex plugin marketplace add middle-dot-network/agent-plugin
```

To build a clean submission ZIP for [platform.openai.com/plugins](https://platform.openai.com/plugins):

```bash
node scripts/build-openai-zip.mjs
```

### Portable Agent Skills Only (`npx skills` for Codex, Cursor, Copilot, Claude Code, Antigravity)

Install just the 7 `SKILL.md` runbooks into any `agentskills.io`-compatible agent:

```bash
npx skills add middle-dot-network/agent-plugin
```

## Repository Layout

```text
.
├── plugin.json                        # Agent Plugins 1.0 manifest (ChatGPT & Codex)
├── mcp.json                           # Agent Plugins 1.0 remote HTTP MCP config (OAuth discovery)
├── .agents/
│   └── plugins/marketplace.json       # Codex repo marketplace catalog
├── .antigravity-plugin/
│   └── plugin.json                    # Google Antigravity plugin manifest
├── mcp_config.json                    # Google Antigravity remote HTTP MCP config
├── .claude-plugin/
│   └── marketplace.json               # Claude Code plugin marketplace manifest
├── plugins/claude-code/               # Clean Claude Code Directory bundle
├── .cursor-plugin/
│   └── plugin.json                    # Cursor plugin manifest
├── .mcp.json                          # Claude Code / Cursor remote HTTP MCP config
├── gemini-extension.json              # Gemini CLI extension manifest (with keychain API key prompt)
├── GEMINI.md                          # Gemini CLI session context
├── rules/
│   ├── AGENTS.md                      # Antigravity always-on plugin guidelines
│   └── middle-network.mdc             # Cursor rule
├── assets/
│   ├── icon.png                       # 512x512 square PNG icon (ChatGPT & Codex)
│   └── logo.svg                       # 1:1 square SVG logo asset (Antigravity & Cursor)
├── scripts/
│   └── build-openai-zip.mjs           # Builds dist/middle-network-openai-plugin.zip
└── skills/
    ├── diagnose-email-deliverability/SKILL.md
    ├── audit-dns-migration/SKILL.md
    ├── troubleshoot-global-dns/SKILL.md
    ├── dmarc-report-triage/SKILL.md
    ├── triage-email-headers/SKILL.md
    ├── domain-due-diligence/SKILL.md
    └── audit-robots-and-crawlers/SKILL.md
```

## Privacy & Terms

- **Privacy Policy:** [middle.network/privacy/](https://middle.network/privacy/)
- **Terms of Service:** [middle.network/terms/](https://middle.network/terms/)

## License

MIT - Copyright (c) 2026 Middle Enterprises Pty Ltd (ABN 88 633 909 412, Australia). See [LICENSE.md](./LICENSE.md).
