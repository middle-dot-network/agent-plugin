---
name: audit-robots-and-crawlers
description: >-
  Build, lint, and test robots.txt policies against major search engines, AI
  search bots (GPTBot, ClaudeBot, PerplexityBot, Googlebot), and AI training
  crawlers using RFC 9309 longest-match rules, inspect live crawler files
  (robots.txt, XML sitemap, llms.txt, RFC 9116 security.txt) and Google Search
  favicon crawlability, flag public-disclosure security footguns, and verify
  bot User-Agents, crawler IPs, or RFC 9421 Web Bot Auth signatures.
---

# Audit robots.txt & Crawler Policies

Design, validate, and test `robots.txt` directives, inspect live crawler files, and verify crawler traffic using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## Inputs to Confirm

- **Draft or existing `robots.txt` text** (for offline policy audit/testing) or a live **domain/URL** (to inspect live `robots.txt`, sitemap, and `llms.txt` via `crawler_files`).
- **Sample URLs or paths to test** (optional, up to 20 paths such as `/`, `/blog/post`, `/api/`, `/admin/`).
- **Target bot User-Agents** (optional, up to 25 tokens; defaults to `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, `ClaudeBot`, `Google-Extended`, and `AhrefsBot`).
- **Log User-Agent string and/or source IP** (optional) when verifying whether an incoming crawler is genuine or impersonated.

## Audit & Verification Workflow

1. **Fetch live crawler files & favicon crawlability (if a live site URL/domain is supplied):**
   - Call `crawler_files` (`{ "domain": "<domain>" }`) to inspect the live `robots.txt`, XML sitemap links, and `llms.txt` published by the site.
   - Call `favicon` (`{ "url": "<url>" }`) to check whether `<link rel="icon">`, `apple-touch-icon`, Web App Manifest icons, and `/favicon.ico` meet Google Search eligibility (48px multiples or square SVG) and are not blocked from `Googlebot` or `Googlebot-Image` by `robots.txt` rules (such as `Disallow: /assets/`).
2. **Lint and test `robots.txt` rules offline:**
   - Call `robots_tester` with `{ "text": "<robots_txt>", "domain": "<domain>", "testUrls": [...], "bots": [...] }`.
   - Inspect syntax errors (missing colons, directives before `User-agent`, invalid `Sitemap` URLs, unrecognised directives), `Crawl-delay` notes, public-disclosure warnings (such as listing sensitive `/admin`, `/staging`, `/backup`, or `/internal-config` paths in `Disallow`), and the per-bot RFC 9309 longest-match allow/disallow matrix.
3. **Identify claimed crawlers and bot operators:**
   - For any User-Agent string or bot name the user wants to allow, block, or verify, call `user_agent` (`{ "text": "<ua_or_bot_name>" }`) and/or `bot_operator` (`{ "domain": "<operator_domain>" }`) to check status against our daily-refreshed verified bots directory and inspect the health of any RFC 9421 Web Bot Auth key directories its bots publish.
   - To validate a bot's RFC 9421 Web Bot Auth key directory directly (`/.well-known/http-message-signatures-directory` Ed25519 JWKS keys, directory HTTP Message Signatures, Content-Type, and Cache-Control headers), call `web_bot_auth` (`{ "url": "<bot_origin_or_directory_url>" }`).
4. **Verify crawler IPs from server logs (if provided):**
   - Never trust a `User-Agent` header alone. Run `reverse_dns`, `asn`, and `whois_ip` in parallel on the source IP to confirm whether FCrDNS hostnames and owning ASN match the claimed crawler operator.

## Output Format

1. **Policy Verdict & Security Warnings:** Highlight any syntax faults, unintended search engine blocks, or sensitive paths leaked via `Disallow` rules (remind the user that `robots.txt` is public advisory metadata, not access control).
2. **Bot x URL Decision Matrix:** Clear `ALLOW` / `DISALLOW` table showing which rule matched for search engines, AI search bots, and AI training crawlers.
3. **Crawler Verification Findings (if log IPs/UAs were supplied):** Genuine vs spoofed bot verdict backed by `user_agent`, `bot_operator`, `reverse_dns` (FCrDNS), and `asn`.
4. **Copy-Paste Improved `robots.txt`:** Clean, valid `robots.txt` tailored to the user's SEO and AI crawling goals.
