---
name: audit-robots-and-crawlers
description: >-
  Build, lint, and test robots.txt policies against major search engines, AI
  search bots, and AI training crawlers using RFC 9309 longest-match rules,
  flag public-disclosure security footguns, and verify bot User-Agents or
  crawler IPs from access logs.
---

# Audit robots.txt & Crawler Policies

Design, validate, and test `robots.txt` directives and verify crawler traffic offline using the passive, read-only `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **Draft or existing `robots.txt` text** (required for policy audit or URL testing), plus optional **domain** label.
- **Sample URLs or paths to test** (optional, up to 20 paths such as `/`, `/blog/post`, `/api/`, `/admin/`).
- **Target bot User-Agents** (optional, up to 25 tokens; defaults to `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, `ClaudeBot`, `Google-Extended`, and `AhrefsBot`).
- **Log User-Agent string and/or source IP** (optional) when verifying whether an incoming crawler is genuine or impersonated.

## Audit & Verification Workflow

1. **Lint and test `robots.txt` rules offline:**
   - Call `robots_builder` with `{ "text": "<robots_txt>", "domain": "<domain>", "testUrls": [...], "bots": [...] }`.
   - Inspect syntax errors (missing colons, directives before `User-agent`, invalid `Sitemap` URLs, unrecognised directives), `Crawl-delay` notes, public-disclosure warnings (such as listing sensitive `/admin`, `/staging`, `/backup`, or `/.env` paths in `Disallow`), and the per-bot RFC 9309 longest-match allow/disallow matrix.
2. **Identify claimed crawlers and bot operators:**
   - For any User-Agent string or bot name the user wants to allow, block, or verify, call `user_agent` (`{ "text": "<ua_or_bot_name>" }`) to check Cloudflare Radar verified bot status, operator family, maturity level, and official verification method.
3. **Verify crawler IPs from server logs (if provided):**
   - Never trust a `User-Agent` header alone. Run `reverse_dns`, `asn`, and `whois_ip` in parallel on the source IP to confirm whether FCrDNS hostnames and owning ASN match the claimed crawler operator.

## Output Format

1. **Policy Verdict & Security Warnings:** Highlight any syntax faults, unintended search engine blocks, or sensitive paths leaked via `Disallow` rules (remind the user that `robots.txt` is public advisory metadata, not access control).
2. **Bot x URL Decision Matrix:** Clear `ALLOW` / `DISALLOW` table showing which rule matched for search engines, AI search bots, and AI training crawlers.
3. **Crawler Verification Findings (if log IPs/UAs were supplied):** Genuine vs spoofed bot verdict backed by `user_agent`, `reverse_dns` (FCrDNS), and `asn`.
4. **Copy-Paste Improved `robots.txt`:** Clean, valid `robots.txt` tailored to the user's SEO and AI crawling goals.
