# Endpoints

## Store API
| Method | Path | Notes |
|---|---|---|
| GET | `/store/products?q=&category=&cursor=` | Active only; prices for the session currency |
| GET | `/store/products/{handle}` | Variants with availability flag (not exact stock) |
| POST | `/store/carts` | Returns cart id + token |
| POST/PATCH/DELETE | `/store/carts/{id}/lines[/{lineId}]` | Quantity limits |
| POST | `/store/carts/{id}/promotions` | Apply code |
| POST | `/store/carts/{id}/shipping-address` · `/shipping-method` | Returns rates and taxes |
| POST | `/store/carts/{id}/checkout` | `Idempotency-Key`; reserves stock; creates order + payment session |
| GET | `/store/orders/{id}` | Customer session or signed guest token |
| POST | `/webhooks/{provider}` | Signature checked |

## Admin API (prefix `/admin`)
Products, variants, prices, inventory adjustments (with reason), orders (search, capture, cancel,
refund), shipments, returns, promotions, customers, staff and roles, reports.
