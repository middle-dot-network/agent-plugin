---
name: domain-due-diligence
description: >-
  Perform passive domain, vendor, or IP due diligence and security triage using
  domain WHOIS and Registration Data Access Protocol (RDAP), domain age and
  expiry, Certificate Transparency (CT) logs, subdomain discovery, Border
  Gateway Protocol (BGP) / Autonomous System Number (ASN) routing, RPKI,
  IP geolocation (GeoIP), reverse DNS (rDNS/PTR), Punycode/IDN homograph and
  JA4 fingerprint checks, and spam or DNS blocklists. Use when vetting a vendor
  domain, investigating phishing or typosquatting domains, or triaging log IPs.
---

# Domain & IP Due Diligence

Collect passive ownership, infrastructure, certificate, and reputation intelligence using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`). All tools in this runbook are strictly passive and send no active probes to the target.

## Workflow A: Domain Due Diligence

When given a domain (for example `example.com`):

1. **Registration & Ownership:**
   - `whois` (`{ "domain": "<domain>" }`) - registrar, EPP status locks, nameservers, org details.
   - `domain_age` (`{ "domain": "<domain>" }`) - flag newly registered domains (< 30 days) or imminent expiry.
   - If the domain contains non-ASCII characters or `xn--`, also run `punycode` to check for IDN homograph/look-alike spoofing.
2. **DNS & Infrastructure Footprint:**
   - `dns_lookup` (`{ "domain": "<domain>" }`) - capture live `A`, `AAAA`, `CNAME`, `MX`, `NS`, `TXT`, and `CAA` records.
   - `asn` (`{ "target": "<domain>" }`) - inspect hosting ASN, BGP prefixes, RPKI ROA validity, and upstream providers.
   - `subdomains` (`{ "domain": "<domain>" }`) - enumerate known live subdomains and flag potential dangling `CNAME` targets.
3. **Certificate & Reputation Context:**
   - `ct_logs` (`{ "domain": "<domain>" }`) - review issued SSL/TLS certificates, CAs, and unexpected wildcard or subdomain certs.
   - `dns_blocklists` (`{ "domain": "<domain>" }`) - screen the domain and its CNAME chain against 100+ threat, malware, phishing, ad/tracker, and risk DNS blocklists.
   - `blacklist` (`{ "target": "<domain>" }`) - verify whether the domain or its mail/web IPs appear on spam/abuse RBLs.

## Workflow B: IP Address or Log Artifact Triage

When given an IP address, User-Agent, PEM cert, or JA4 fingerprint from logs:

- **Single IP:** Run `asn`, `whois_ip`, `geoip`, `reverse_dns`, and `blacklist` in parallel.
- **Multiple IPs (up to 50):** Run `bulk_ip` first to cluster by ASN and country, then deep-dive outliers.
- **User-Agent / Crawler:** Run `user_agent` to identify browser details or verified bot/AI crawler operators, or `robots_tester` to validate and test `robots.txt` rules against verified bot categories offline.
- **JA4 / JA4+ Fingerprint:** Run `ja4` to decode TLS/HTTP/TCP/X.509/SSH fingerprint fields.
- **PEM Certificate or CSR:** Run `cert_decoder` to inspect SANs, issuer, expiry, and key algorithm.

## Output Format

1. **Risk Summary:** Concise plain-English assessment (`Low`, `Medium`, or `Elevated` risk signals) highlighting concrete red flags (newly registered domain, IDN look-alike, DNSBL listing, invalid RPKI, suspicious hosting ASN, or unexpected certificates).
2. **Ownership & Infrastructure Table:** Registrar, creation/expiry age, primary ASN/organisation, country, nameservers, and mail provider.
3. **Notable Findings:** Subdomains/CT anomalies, reputation hits, and recommended follow-up actions.
