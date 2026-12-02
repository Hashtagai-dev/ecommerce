# Overview

```
 storefront (SSR) ─┐                         ┌──► PSP (payment intents) ◄── webhooks
 mobile app ───────┼──► Store API ──┐        │
 admin (SPA) ──────┴──► Admin API ──┼──► core modules ──► PostgreSQL
                                    │        │
                                    │        └──► outbox ──► workers: emails, search index,
                                    │                       stock release, fulfilment sync
                                    └──► search engine (Postgres FTS → Meilisearch/Typesense)
```

## Modules
| Module | Owns |
|---|---|
| catalog | Products, variants (SKU), options, categories, collections, media |
| pricing | Price lists per currency/region/customer group; tax-inclusive or exclusive |
| inventory | Stock per variant and location; reservations |
| cart | Guest and customer carts, line items, merge on login |
| checkout | Addresses, shipping method, totals, payment session, order creation |
| payments | Payment intents, captures, refunds, PSP webhooks |
| orders | Order state machine, history, invoices |
| fulfillment | Shipments, tracking, carriers |
| promotions | Coupons and automatic discounts with rules |
| returns | RMA, refunds, restocking |
| customers | Accounts, addresses, groups |

## Order lifecycle
```
 cart ─► checkout ─► pending_payment ─► paid ─► partially_fulfilled ─► fulfilled ─► completed
                          │               │
                          ▼               ▼
                       expired         canceled / refunded (full or partial)
```
Payment status and fulfilment status are tracked separately from the order status.

## Checkout flow
1. Cart is validated: products active, prices recalculated server-side, promotions applied.
2. Shipping rates and taxes calculated for the address.
3. **Stock reserved** for each line (TTL 15 min).
4. Order created as `pending_payment` with a snapshot of lines and totals; payment intent created
   with the order total and an idempotency key.
5. PSP webhook `payment succeeded` → order `paid`, reservations committed, confirmation email.
6. No payment before TTL → order `expired`, reservations released.
