---
name: checkout-review
description: Review checkout, payment and inventory code for overselling, price tampering, double charging and order state bugs.
---

# Checkout review
Report file:line for each problem.
- Totals recalculated on the server with the shared totals function; client prices ignored.
- Stock reserved with a conditional update inside the order transaction; released on expiry.
- Order creation idempotent (checkout key); PSP calls with idempotency keys; no network call inside a DB transaction.
- `paid` only from verified webhook or server retrieve.
- Order lines store snapshots (title, SKU, price, tax, discount).
- State transitions via conditional UPDATE; events recorded.
- Money as integer minor units; one rounding rule.
