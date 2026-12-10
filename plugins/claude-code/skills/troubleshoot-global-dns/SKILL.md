---
name: troubleshoot-global-dns
description: >-
  Diagnose regional DNS outages, website down or slow page speed issues, stale
  caches, Geo-DNS or CDN routing differences, country or resolver-level DNS
  blocking and filtering, and HTTP geo-blocking, censorship, or WAF blocks
  using global probes, public resolvers, and RFC 8914 Extended DNS Errors
  (EDE).
---

# Troubleshoot Global DNS & Regional Resolution

Investigate regional reachability complaints, Geo-DNS split answers, DNS latency spikes, resolver-level DNS filtering, and regional HTTP geoblocking across worldwide probes using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **Domain or URL** (required), for example `example.com` or `https://example.com/`.
- **Record type** (optional, defaults to `A`; also supports `AAAA`, `CNAME`, `MX`, `TXT`, `NS`, `HTTPS`, `DS`, `DNSKEY`).
- **Affected cities, countries, or regions** (optional), for example `au-sydney`, `gb-london`, `DE`, `@EU`, `@APAC`, or IPv6-capable probes (`features: ["ipv6"]`).

## Investigation Workflow

1. **Discover available global probes:**
   - Call `list_probes` (0 units) first to inspect available canonical `<iso2>-<city>` probe IDs (such as `au-sydney`, `gb-london`, `de-frankfurt`, `us-virginia`), country/continent selectors (`@EU`, `@NA`, `@OC`, `@AS`, `@APAC`), and capabilities (`features: ["ipv6"]`). Pick representative locations across affected and control regions (or pass `["all"]`, respecting the caller's tier cap).
2. **Check global DNS propagation and Geo-DNS consensus:**
   - Run `dns_propagation` (`{ "domain": "<domain>", "type": "<type>", "regions": [...], "resolvers": ["all"] }`) to compare answers across global probes and public resolvers (Cloudflare, Google, Quad9, OpenDNS, etc.).
   - Flag regional consensus splits: distinguish expected **CDN / Geo-DNS** routing from missing records, `NXDOMAIN`, `SERVFAIL`, or resolver-level blocking indicated by **RFC 8914 Extended DNS Errors (EDE)** (such as `Filtered`, `Blocked`, `Censored`, `DNSSEC Bogus`, or `No Reachable Authority`).
3. **Separate authoritative faults from stale recursive caches:**
   - Run `dns_auth_vs_cache` (`{ "domain": "<domain>", "type": "<type>", "regions": [...] }`) to compare authoritative nameserver answers directly against cached public resolvers.
   - Run `dns_health` (`{ "domain": "<domain>" }`) and `dnssec` (`{ "domain": "<domain>" }`) to check for lame delegations, SOA serial drift across nameservers, or broken DNSSEC chains causing `SERVFAIL`.
4. **Check DNS filter blocklists, regional DNS latency & resolved endpoints:**
   - If resolvers return `NXDOMAIN`, `0.0.0.0`, or RFC 8914 EDE `Filtered`/`Blocked`, run `dns_blocklists` (`{ "domain": "<domain>" }`) to check whether the domain or a CNAME target appears on 100+ DNS filter and threat blocklists (AdGuard, Pi-hole, HaGeZi, OISD, URLHaus, Phishing Army, etc.).
   - If the user reports regional slowness, run `dns_speed` (`{ "domain": "<domain>", "regions": [...] }`) to compare cached vs uncached resolver latency worldwide.
   - For unexpected regional IPs returned by `dns_propagation`, run `geoip` and `asn` to verify whether traffic is landing on the intended CDN/origin region or a sinkhole/blockpage ASN.
5. **Check HTTP-level geoblocking, regional speed, or outages (if DNS is clean):**
   - If global DNS resolves cleanly everywhere and the user suspects **HTTP-level country geoblocking, WAF geo-rules, IPv6-only regressions, or regional firewalling**, run `geoblock` (supports `method`, `followRedirects`, `acceptLanguage: "local"`, `ipVersion: "auto"|"ipv4"|"ipv6"`, and `ua` presets), `is_it_down`, or `http` (also supports `ipVersion`) across the affected and control `regions` to compare HTTP status codes, headers, and response behavior directly.
   - If the user reports regional website slowness or IPv4 vs IPv6 path differences rather than hard blocks, run `web_speed` (`{ "url": "<url>", "regions": [...], "ipVersion": "auto"|"ipv4"|"ipv6" }`), `ping`, `tcp_ping`, or `port_check` (all support `ipVersion`) to compare DNS, TCP, TLS, TTFB, and CDN cache headers across global probes.

## Output Format

1. **Incident Summary:** Plain-English root cause (`Healthy Geo-DNS`, `Stale Cache / TTL Drift`, `Authoritative Nameserver Fault`, `DNSSEC SERVFAIL`, `Resolver / Regional DNS Filtering`, or `HTTP Geoblock / Regional WAF Rule`).
2. **Regional Findings Table:** Probe/resolver location, returned answer(s) or HTTP status, ASN/GeoIP owner, RCODE / RFC 8914 EDE code, and latency.
3. **Prioritised Remediation:** Concrete steps to restore resolution or reachability (fix NS/SOA drift, repair or disable broken DNSSEC, request unblock with filtering resolvers, or adjust regional CDN/WAF geo-rules).
