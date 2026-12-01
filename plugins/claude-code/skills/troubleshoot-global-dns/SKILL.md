---
name: troubleshoot-global-dns
description: >-
  Diagnose regional DNS outages, slow resolution, stale caches, Geo-DNS or CDN
  routing differences, and country or resolver-level DNS blocking using global
  multi-cloud probes (Azure and GCP), public resolvers, and RFC 8914 Extended
  DNS Errors.
---

# Troubleshoot Global DNS & Regional Resolution

Investigate regional reachability complaints, Geo-DNS split answers, DNS latency spikes, and resolver-level DNS filtering across worldwide multi-cloud probes using the passive, read-only `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **Domain** (required), for example `example.com`.
- **Record type** (optional, defaults to `A`; also supports `AAAA`, `CNAME`, `MX`, `TXT`, `NS`, `HTTPS`, `DS`, `DNSKEY`).
- **Affected regions, countries, or cloud providers** (optional), for example Europe, APAC, `azure`, `gcp`, or IPv6-capable probes.

## Investigation Workflow

1. **Discover available multi-cloud probes:**
   - Call `list_probes` (0 units) first to inspect available global probe IDs, cloud providers (`providers: ["azure"]` or `["gcp"]`), and capabilities (`features: ["ipv6"]`). Pick representative probe IDs across affected and control regions (or pass `["all"]`, respecting the caller's tier cap).
2. **Check global DNS propagation and Geo-DNS consensus:**
   - Run `dns_propagation` (`{ "domain": "<domain>", "type": "<type>", "regions": [...], "resolvers": ["all"] }`) to compare answers across global probes and public resolvers (Cloudflare, Google, Quad9, OpenDNS, etc.).
   - Flag regional consensus splits: distinguish expected **CDN / Geo-DNS** routing from missing records, `NXDOMAIN`, `SERVFAIL`, or resolver-level blocking indicated by **RFC 8914 Extended DNS Errors (EDE)** (such as `Filtered`, `Blocked`, `Censored`, `DNSSEC Bogus`, or `No Reachable Authority`).
3. **Separate authoritative faults from stale recursive caches:**
   - Run `dns_auth_vs_cache` (`{ "domain": "<domain>", "type": "<type>", "regions": [...] }`) to compare authoritative nameserver answers directly against cached public resolvers.
   - Run `dns_health` (`{ "domain": "<domain>" }`) and `dnssec` (`{ "domain": "<domain>" }`) to check for lame delegations, SOA serial drift across nameservers, or broken DNSSEC chains causing `SERVFAIL`.
4. **Measure regional DNS latency and inspect resolved endpoints:**
   - If the user reports regional slowness, run `dns_speed` (`{ "domain": "<domain>", "regions": [...] }`) to compare cached vs uncached resolver latency worldwide.
   - For unexpected regional IPs returned by `dns_propagation`, run `geoip` and `asn` to verify whether traffic is landing on the intended CDN/cloud region or a sinkhole/blockpage ASN.

## Active HTTP Geoblock Handoff Note

All MCP tools in this bundle are strictly passive and read-only. If global DNS resolves cleanly to the expected CDN/origin IPs everywhere and the user suspects **HTTP-level country geoblocking, WAF geo-rules, or regional firewalling**, explain that active HTTP probes (`geoblock`, `is-it-down`, `web-speed`) are excluded from the passive MCP server and direct them to run the free global HTTP check at `https://middle.network/web/geoblock/`.

## Output Format

1. **Incident Summary:** Plain-English root cause (`Healthy Geo-DNS`, `Stale Cache / TTL Drift`, `Authoritative Nameserver Fault`, `DNSSEC SERVFAIL`, `Resolver / Regional DNS Filtering`, or `DNS Healthy - Check HTTP Geoblock`).
2. **Regional Findings Table:** Probe/resolver region, returned answer(s), ASN/GeoIP owner, RCODE / RFC 8914 EDE code, and latency.
3. **Prioritised Remediation:** Concrete steps to restore resolution (fix NS/SOA drift, repair or disable broken DNSSEC, request unblock with filtering resolvers, or verify HTTP geo-rules).
