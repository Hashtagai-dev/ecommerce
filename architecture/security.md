# Security

| Threat | Control |
|---|---|
| Price tampering | Totals always recalculated on the server; client sends ids and quantities only |
| Card data exposure | Hosted fields / payment elements from the PSP; your servers never see the PAN (PCI SAQ A) |
| Fake payment confirmation | Order becomes `paid` only from a verified PSP webhook (or server-side retrieve), never from the redirect |
| Coupon abuse | Usage limits per code and per customer, checked in the order transaction; codes are not guessable |
| Inventory hoarding by bots | Reservation TTL, per-customer quantity limits, rate limits and bot protection on checkout |
| Account takeover | Rate-limited login, breached-password check, MFA for admins |
| Admin over-privilege | Roles (catalog, orders, support, finance); refunds above a threshold need approval |
| IDOR on orders | Orders fetched by id **and** customer (or a signed guest token) |
| Webhook replay | Signature + event id deduplication |
