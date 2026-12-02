# Structure (NestJS reference)
```
src/
├── shared/        money.ts, totals.ts, outbox.ts, idempotency.ts
├── modules/
│   ├── catalog/  pricing/  inventory/  cart/  checkout/
│   ├── payments/ (PaymentProvider interface + adapters)
│   ├── orders/   fulfillment/  returns/  promotions/  customers/
│   └── admin/    (controllers only; reuse module services)
├── workers/       outbox, reservation expiry, search indexer, emails
└── main.ts
```
`checkout` orchestrates `cart`, `pricing`, `promotions`, `inventory`, `payments` and `orders`.
Nothing else orchestrates; modules do not call `checkout`.
