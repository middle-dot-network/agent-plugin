---
name: triage-email-headers
description: >-
  Analyse raw RFC 5322 email headers ("Show original" / message source) to
  trace Received delivery hops and relay delays, verify SPF, DKIM, DMARC, and
  ARC Authentication-Results, enrich the originating sending IP with BGP ASN,
  reverse DNS (PTR), WHOIS/RDAP, GeoIP, and spam blacklists (DNSBL/RBL), and
  assess whether an email is legitimate, delayed, forwarded, phishing, or
  spoofed.
---

# Triage Email Headers

Investigate pasted raw email headers using passive, read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`) to trace every mail hop, explain delivery delays, and detect spoofing or authentication failures.

## Inputs to Confirm

- **Raw email headers** (required), pasted from "Show original" / "View message source" (at least 20 characters; exclude private body attachments if not needed).
- **Primary question** (optional): spoofing/phishing assessment, spam placement diagnosis, or delivery delay analysis.

## Investigation Workflow

1. **Parse headers and trace hops:**
   - Call `email_headers` (`{ "text": "<raw_headers>" }`) to extract the ordered `Received` hop chain, per-hop delays, `Authentication-Results`, `ARC-Authentication-Results`, `Return-Path`, `From`, `Reply-To`, and originating client/server IP.
   - If raw Unix timestamps or cross-timezone date headers need comparison, use `time_convert` to normalise timestamps into UTC.
2. **Enrich the originating sending IP(s):**
   - Run `asn`, `whois_ip`, `geoip`, `reverse_dns`, and `blacklist` in parallel on the originating external sending IP (and any suspicious intermediate relay IP).
   - Verify whether forward-confirmed reverse DNS (`FCrDNS`) and the owning ASN match the claimed mail provider or sender organisation.
3. **Check live DNS authentication for the `From` and `Return-Path` domains:**
   - Run `spf`, `dmarc`, and `dkim` (passing the `s=` selector from the `DKIM-Signature` header) on the header `From` domain (and `Return-Path` domain if different) to see whether authentication failed due to misconfiguration, forwarding, or outright spoofing.

## Output Format

1. **Verdict Summary:** Clear assessment (`Legitimate`, `Legitimate - Misconfigured`, `Forwarded / Mailing List`, or `Likely Spoofed / Suspicious`), plus total transit time and the slowest hop if delivery was delayed.
2. **Authentication & Alignment Table:** Status for `SPF`, `DKIM`, `DMARC`, `ARC`, `From` vs `Return-Path` / `Reply-To` alignment, and live DNS policy (`p=none`/`quarantine`/`reject`).
3. **Originating IP & Hop Timeline:** Sending IP, ASN/organisation, country, PTR/FCrDNS status, DNSBL hits, and an ordered hop-by-hop delay table.
4. **Recommended Action:** Concrete next steps (safe to trust, flag as phishing, or exact SPF/DKIM/DMARC fixes for the sending domain).
