---
name: audit-dns-migration
description: >-
  Audit a domain's live Domain Name System (DNS) records, authoritative
  nameserver health, DNSSEC (Domain Name System Security Extensions) chain of
  trust, proposed new nameservers, BIND and Azure DNS zone files, TTLs, and
  global DNS propagation before or after switching DNS providers. Use when
  planning a nameserver cutover, checking for stale caches, or linting a zone
  file.
---

# Audit DNS Migration

Verify DNS integrity before and after migrating authoritative nameservers using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **Domain** (required), for example `example.com`.
- **Proposed new nameservers** (optional for pre-cutover), for example `ns1.newhost.com,ns2.newhost.com`.
- **BIND or Azure DNS zone file** (optional) if the user wants to verify every subdomain, DKIM selector, DMARC, SRV, and custom record via `zone_precheck` (`expected`, `current`, or `target` state) or lint/format via `zone_format` (raw `text` or base64 `file` for `.zone`/`.txt`/`.db`/`.dns`/`.bind`/`.gz`/`.zip`).

## Pre-Migration Workflow

1. **Snapshot live records & subdomains:** Run `dns_lookup` (`{ "domain": "<domain>" }`) to capture all current `A`, `AAAA`, `CNAME`, `MX`, `NS`, `TXT`, `SOA`, and `CAA` records (noting any RFC 8914 Extended DNS Errors), and run `subdomains` (`{ "domain": "<domain>" }`) so critical subdomains (API, mail, CDN, SaaS CNAMEs) are not missed during zone transfer.
2. **Audit current nameservers:** Run `dns_health` (`{ "domain": "<domain>" }`) to detect lame delegations, mismatched SOA serials, RFC 8914 EDE faults, or glue issues.
3. **Check DNSSEC cutover risk:** Run `dnssec` (`{ "domain": "<domain>" }`).
   - **Critical safety check:** If DNSSEC is currently enabled (`DS` records present at the parent registry), warn the user explicitly! Changing nameservers without either coordinating DNSSEC keys/DS records or disabling DNSSEC first (and waiting for DS TTL expiry) will cause a total DNS outage.
4. **Compare against new or current nameservers:** Run `zone_precheck` (`{ "domain": "<domain>", "ns": "<proposed_ns_list>" }`). When the user provides a BIND or Azure DNS zone file, pass `text` (or base64 `file` + `filename`) with `zoneRole`: `"expected"` (servers must match file), `"current"` (export checked for live drift + migration parity), or `"target"` (preview live changes + verify staging on new NS). `zone_precheck` also verifies DNSSEC `DS`/`DNSKEY` cutover safety on proposed nameservers.
5. **Lint exported zone file (if supplied):** Run `zone_format` (accepts raw `text` or base64 `file` for BIND and Azure DNS zones) to check syntax, SOA timers, missing trailing dots, duplicate SPF records, and formatting.

## Post-Migration Verification Workflow

When the user says they have updated nameservers or changed a record:

1. Call `list_probes` (0 units) to discover available global probe IDs (canonical `<iso2>-<city>` IDs such as `au-sydney` or `gb-london`, country codes, `@EU`/`@NA`/`@OC` continents, and optional `features` such as `["ipv6"]`) if the user cares about specific geographies.
2. Run `dns_propagation` (`{ "domain": "<domain>", "type": "<NS|A|MX|TXT>" }`) to see which worldwide resolvers have picked up the change.
3. Run `dns_auth_vs_cache` (`{ "domain": "<domain>", "type": "<record_type>" }`) to confirm whether mismatches are simply stale recursive TTLs versus authoritative drift.
4. For web-facing cutovers, follow up with `is_it_down` and `web_speed` across key `regions` (and `pqc_readiness` if migrating CDN/edge TLS) to verify regional reachability and latency after delegation updates.

## Output Format

1. **Go / No-Go Verdict:** Clear `SAFE TO CUT OVER`, `CAUTION`, or `BLOCKED` recommendation.
2. **DNSSEC Risk Callout:** Explicit status of `DS`/`DNSKEY` records and exact sequencing required.
3. **Record Diff & Missing Entries:** Highlight any `A`, `AAAA`, `MX`, `TXT` (especially SPF/DKIM/DMARC/domain verification), or `CAA` records missing on the new nameservers.
4. **Cutover Checklist:** Short, ordered steps (lower TTLs, fix missing records, handle DNSSEC, switch registrar NS, verify with `dns_propagation`).
