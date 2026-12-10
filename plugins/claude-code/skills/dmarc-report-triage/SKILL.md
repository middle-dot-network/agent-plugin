---
name: dmarc-report-triage
description: >-
  Analyse DMARC aggregate (RUA, RFC 7489 .xml/.gz/.zip) and SMTP TLS-RPT
  (RFC 8460 .json/.gz/.zip) reports to identify legitimate senders failing SPF
  or DKIM alignment versus spoofed or malicious sources, diagnose inbound
  STARTTLS / MTA-STS / DANE failures, and enrich failing source IPs with BGP
  ASN, reverse DNS (PTR), WHOIS/RDAP, GeoIP, and spam blacklist (DNSBL/RBL)
  data.
---

# DMARC Report Triage

Parse DMARC aggregate (`RUA`) reports and investigate failing sending IPs using the `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **DMARC or TLS-RPT report content:** Raw DMARC RUA XML text or base64-encoded `.xml`, `.gz`, or `.zip` archive payload. If the user instead supplies an SMTP TLS-RPT (RFC 8460) report (`.json`, `.json.gz`, `.gz`, or `.zip`), run `tls_rpt_reports` alongside `mta_sts` and `tls_rpt` to triage SMTP TLS negotiation failures.
- **Policy domain** (extracted from the report, or supplied by the user).

## Triage Workflow

1. **Parse the DMARC RUA report:**
   - Call `dmarc_reports` with the XML text or base64-encoded `.xml`/`.gz`/`.zip` report payload.
   - Extract the reporting organization, date range, published policy, total message volume, and every source IP with its SPF/DKIM pass/fail and alignment results.
2. **Check live authentication state for the domain:**
   - Run `dmarc`, `spf`, and `dkim` on the policy domain to compare the report's published policy against the live DNS records today.
3. **Enrich failing or high-volume source IPs:**
   - For multiple failing IPs (up to 50 at once), run `bulk_ip` to retrieve owner, ASN, CIDR network, GeoIP country, and PTR hostname in a single call.
   - For the top suspicious or unrecognised failing IPs, run `reverse_dns`, `asn`, `whois_ip`, and `blacklist` to distinguish:
     - **Legitimate third-party SaaS senders** (for example SendGrid, Mailchimp, Zendesk, Salesforce, Microsoft 365, Google Workspace) missing from SPF or missing DKIM signing.
     - **Mail forwarding** (SPF fails because the forwarding server's IP is not in SPF, while DKIM passes or breaks in transit).
     - **Spoofing / abuse** (unrelated residential/bulletproof ASNs or IPs listed on DNSBLs).
4. **Generate remediation records:**
   - If SPF or DMARC changes are needed, call `email_generators` to build exact updated DNS TXT records (checking that SPF remains under the 10-DNS-lookup limit).

## Output Format

1. **Report Summary:** Domain, report window, total messages, overall DMARC pass rate, and current policy (`p=none`/`quarantine`/`reject`).
2. **Source Classification Table:** Group source IPs by sender/ASN with columns: `Source / ASN`, `PTR Hostname`, `Volume`, `SPF`, `DKIM`, `DMARC`, and `Classification` (`Legitimate - Fix Config`, `Forwarding`, `Spoofing / Unknown`).
3. **Actionable Next Steps:** Specific per-service remediation (add DKIM key, update SPF include, or safely advance DMARC from `p=none` to `p=quarantine` / `p=reject`).
