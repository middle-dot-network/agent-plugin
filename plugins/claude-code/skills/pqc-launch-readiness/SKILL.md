---
name: pqc-launch-readiness
description: >-
  Run a Post-Quantum Cryptography (PQC / quantum-safe / quantum-resistant)
  pre-launch readiness audit and generate a CycloneDX 1.6 Cryptographic Bill of
  Materials (CBOM) covering TLS 1.3 hybrid ML-KEM and Kyber key exchange,
  ~1.5 KB ClientHello fragmentation tolerance, IPv6 and HTTP/3 (QUIC) parity,
  edge-vs-origin posture, and MX STARTTLS readiness. Use before production
  launches, CDN/WAF migrations, or CNSA 2.0 / NIST 800-53 / ASD ISM quantum
  compliance reviews.
---

# Post-Quantum Cryptography (PQC) Pre-Launch Readiness

Verify external Post-Quantum Cryptography (PQC) posture before launching a service, cutting over a CDN/WAF, or shipping compliance evidence using read-only tools on the `middle-network` MCP server (`https://mcp.middle.network/`).

## When to Use in DevOps, DevSecOps & CI/CD

- **Pre-launch crypto gate:** Confirm new public endpoints negotiate standardized TLS 1.3 hybrid ML-KEM (`X25519MLKEM768`, `SecP256r1MLKEM768`, or `SecP384r1MLKEM1024`) and do not stall on ~1.5 KB post-quantum `ClientHello` packets due to legacy firewalls or load balancers.
- **CDN / load balancer migration check:** Catch regressions where a new edge, WAF, or ingress controller drops hybrid ML-KEM, breaks IPv6/HTTP3 parity, or leaves retired Kyber draft groups enabled.
- **Compliance & CBOM generation:** Produce a live CycloneDX 1.6 CBOM and map cryptographic readiness against CNSA 2.0, NIST SP 800-53, ASD ISM, and OSA SP-040 handshake headroom requirements.

## Inputs to Confirm

- **Target domain or hostname** (required), for example `example.com` or `api.example.com`.
- **Port** (optional, defaults to `443`).
- **Include mail transport checks** (optional, `includeMail` defaults to `true` for MX `STARTTLS`, `MTA-STS`, `DANE`, and `DNSSEC`).
- **Target probe regions** (optional) to verify PQC parity across multiple geographies.

## Readiness Workflow

1. **Optional regional probe selection:**
   - If testing multi-region CDN/edge parity, call `list_probes` (0 units) first to choose canonical `<iso2>-<city>` IDs or continent selectors (`@EU`, `@NA`, `@OC`, `@AS`).
2. **Run the primary PQC readiness and CBOM audit:**
   - Call `pqc_readiness` (`{ "domain": "<domain>", "port": 443, "includeMail": true, "regions": [...] }`).
   - Inspect:
     - Negotiated TLS 1.3 hybrid ML-KEM groups (`X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`) vs classical-only or retired Kyber drafts (`X25519Kyber768Draft00`).
     - Large ~1.5 KB `ClientHello` fragmentation / middlebox drop resilience.
     - Downgrade resistance, certificate agility, edge-vs-origin posture, and handshake overhead headroom (OSA SP-040 / ML-DSA chain sizing).
     - IPv6 and HTTP/3 (`QUIC`) PQC parity.
     - Primary MX `STARTTLS` PQC posture alongside `MTA-STS`, `DANE`, and `DNSSEC`.
     - Exportable CycloneDX 1.6 CBOM fields returned in `data`.
3. **Correlate classical TLS, protocols, and mail transport controls:**
   - Run `tls` (`{ "domain": "<domain>", "port": 443 }`) to inspect full certificate chain expiry, SANs, key algorithms, TLS 1.2/1.3 cipher posture, and HSTS.
   - Run `protocols` (`{ "domain": "<domain>" }`) to verify IPv4/IPv6, HTTP/2, HTTP/3 (`QUIC`), and HTTPS upgrade alignment.
   - If `includeMail` flagged mail gaps, run `mta_sts`, `dane`, and `dnssec` for targeted remediation details.

## Pipeline Gate & Output Format

1. **Pre-Launch PQC Verdict:** Clear `PASS` (standardized hybrid ML-KEM negotiated cleanly with no ClientHello drops), `WARN` (classical TLS 1.3 only, retired Kyber draft, missing IPv6/HTTP3/regional parity, or mail transport gaps), or `FAIL` (~1.5 KB ClientHello stall/drop, broken TLS 1.3, or critical downgrade/cert failure).
2. **Posture Breakdown Table:** Key exchange group, ClientHello tolerance, IPv6/HTTP3 parity, certificate agility / chain headroom, edge-vs-origin notes, and MX `STARTTLS` / `MTA-STS` / `DANE` status.
3. **Compliance & CBOM Summary:** Key CycloneDX 1.6 CBOM cryptographic assets and any gaps against CNSA 2.0, NIST SP 800-53, or ASD ISM timelines.
4. **Prioritised Remediation Steps:** Concrete CDN/TLS termination, load-balancer MTU/ClientHello, and mail transport changes required before launch.
