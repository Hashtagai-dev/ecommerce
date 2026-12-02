# Blueprint: ecommerce

An online store: catalog with variants, search, cart, checkout, payments, orders, inventory,
shipping, promotions, returns and an admin. Headless by design: the API serves a storefront and an
admin, and later mobile apps or marketplaces.

## Read only what the request needs
Always start with `architecture/overview.md` and `architecture/anti-patterns.md`.

| Request | Then read |
|---|---|
| Full store | `architecture/` → `data/` → `api/` → `backend/` → `frontend/` → `infra/` |
| Checkout and payments | `backend/modules/checkout/` → `architecture/decisions/002-payments.md` |
| Inventory / stock | `architecture/decisions/001-inventory-reservations.md` → `backend/modules/inventory/` |
| Orders lifecycle | `backend/modules/orders/` |
| Discounts / coupons | `backend/modules/promotions/` |
| Storefront only | `api/` → `frontend/` |

## Map
```
ecommerce/
├── architecture/   overview, security, anti-patterns, references, decisions
├── data/           model and PostgreSQL schema
├── api/            store API and admin API
├── backend/        structure, shared/, modules with contracts/ and examples/
├── frontend/       storefront and admin pages, performance and SEO
├── infra/          processes, jobs, CDN, search
├── skills/         tasks the agent can run
└── workflows/      processes that cross layers
```

## Rules
- Reference, not a template: write your own code in the stack requested.
- Money in integer minor units. Orders store a **snapshot** of prices, taxes and product names.
- Stock is reserved at checkout and committed on payment; never "check then decrement" in two steps.
- No stack requested: TypeScript + NestJS + PostgreSQL + a PSP (Stripe, Adyen, local gateway).
# ecommerce
