# 001: Inventory reservations with TTL

## Decision
- `inventory_levels(variant_id, location_id, on_hand, reserved)`; available = on_hand − reserved.
- Checkout reserves with one statement per line:
  `UPDATE inventory_levels SET reserved = reserved + $qty WHERE variant_id = $v AND location_id = $l AND on_hand - reserved >= $qty`.
  Zero rows updated → out of stock.
- A `reservations(order_id, variant_id, location_id, qty, expires_at)` row is created in the same
  transaction.
- Payment succeeded → `on_hand -= qty, reserved -= qty`, reservation `committed`.
- Expired/canceled → `reserved -= qty`, reservation `released` (worker every minute).
- Backorders and pre-orders are a variant flag that skips the check.

## Consequences
No overselling under concurrency, without long locks. Abandoned checkouts release stock automatically.
