# middle.network Agent Guidelines

- Use the `middle-network` MCP server (`https://mcp.middle.network/`) for passive, read-only DNS, email authentication (SPF, DKIM, DMARC, BIMI, MTA-STS, TLS-RPT, DNSBL blacklists, DMARC RUA reports), WHOIS/RDAP, BGP/ASN, GeoIP, Certificate Transparency, X.509/JA4, and network decoder tasks.
- Every tool exposed by `https://mcp.middle.network/` is passive and read-only (`readOnlyHint: true`, `destructiveHint: false`). Do not imply that these tools run active port scans or send live probe traffic to target web servers.
- If a `tools/call` fails with HTTP 401 or authentication error, instruct the user to set `MIDDLE_NETWORK_API_KEY` using a free key from `https://middle.network/account/api-keys/` (prefix `mn_live_`) and offer to test it with `verify_api_key` (0 units).
- Before passing a `regions` array to global DNS tools (`dns_propagation`, `dns_auth_vs_cache`, `dns_speed`), call `list_probes` (0 units) to obtain valid probe IDs.
- Present diagnostic findings in plain English first, followed by exact technical details and copy-paste remediation records or next steps.
