---
name: audit-subdomains-and-takeovers
description: >-
  Audit a domain's external subdomain attack surface via Certificate
  Transparency (CT) logs and DNS, discover shadow IT and orphaned hosts, detect
  dangling CNAME subdomain takeover or hijacking risks, screen CNAME chains
  against 100+ DNS filter and threat blocklists, and verify clean DNS teardown
  in DevSecOps and CI/CD pipelines. Use for periodic attack-surface reviews,
  cloud service decommissioning, or pre-release infrastructure audits.
---

# Subdomain Inventory & Dangling CNAME Takeover Audit

Map live external subdomains, uncover orphaned or shadow IT infrastructure, and catch dangling `CNAME` subdomain takeover vectors using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## When to Use in DevOps, DevSecOps & CI/CD

- **Post-decommission teardown gate:** After destroying cloud apps, buckets, CDNs, or SaaS integrations (for example Azure App Service, AWS S3, GitHub Pages, Netlify, Heroku, or marketing landing pages), verify no orphaned `CNAME` records remain pointing at unclaimed targets.
- **Weekly or monthly DevSecOps sweep:** Track newly issued Certificate Transparency certificates and newly exposed subdomains across production and staging domains.
- **Pre-audit / M&A attack-surface review:** Establish an outside-in inventory of every internet-facing host before pen-testing or compliance assessments.

## Inputs to Confirm

- **Apex domain** (required), for example `example.com`.
- **Expected host inventory or decommissioned hostnames** (optional) to highlight newly discovered shadow IT or confirm deleted records are gone.

## Audit Workflow

1. **Discover live subdomains and dangling CNAMEs:**
   - Run `subdomains` (`{ "domain": "<domain>" }`) to enumerate live subdomains from Certificate Transparency logs and common prefixes, automatically flagging dangling `CNAME` targets and takeover candidates.
2. **Cross-check recent certificate issuance:**
   - Run `ct_logs` (`{ "domain": "<domain>" }`) to inspect unexpired certificates, wildcard coverage, and newly issued subdomain certs over the last 30 days (catches newly spun-up or shadow IT hosts even before DNS wordlists see them).
3. **Screen apex and CNAME targets against DNS blocklists:**
   - Run `dns_blocklists` (`{ "domain": "<domain>" }`) - and re-run on any suspicious or legacy subdomains - to detect threat, malware, phishing, or abused-TLD blocklist hits on the host or its CNAME chain.
4. **Deep-dive high-risk or unexpected subdomains:**
   - For any flagged dangling CNAME, unexpected staging/dev host, or unknown external target:
     - Run `dns_lookup` (`{ "domain": "<subdomain>" }`) to verify the exact `CNAME`/`A`/`AAAA` chain and TTLs.
     - Run `tls` (`{ "domain": "<subdomain>" }`) to check for expired, mismatched, or default provider certificates.
     - Run `http` (`{ "url": "https://<subdomain>" }`) or `hostile_check` (`{ "url": "https://<subdomain>" }`) if the host answers HTTP, to spot unclaimed SaaS error pages, parking pages, or hostile redirects.
     - Run `asn` (`{ "target": "<subdomain>" }`) to identify which hosting network owns the resolved IP.

## Pipeline Gate & Output Format

1. **Attack-Surface Verdict:** Classify as `FAIL` (confirmed dangling CNAME takeover candidate, hostile response, or threat DNS blocklist hit), `WARN` (stale/orphaned staging host, expired cert, or undocumented shadow IT), or `PASS` (all discovered subdomains accounted for and clean).
2. **Dangling CNAME & Takeover Table:** Subdomain, current `CNAME` target, resolution/HTTP status, takeover risk level, and exact DNS record to delete or repoint.
3. **Subdomain & Shadow IT Inventory:** Grouped by routing pattern (primary web/API, CDN/SaaS CNAMEs, mail/auth hosts, staging/dev hosts, and newly observed CT entries).
4. **Remediation & CI/CD Next Steps:** Exact DNS records to remove in IaC (Terraform/Bicep/DNS zone) plus a reminder to re-run `subdomains` after cleanup to confirm zero dangling targets remain.
