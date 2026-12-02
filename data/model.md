# Data model

| Entity | Key fields |
|---|---|
| products | id, handle (slug), title, description, status (`draft`/`active`/`archived`) |
| product_options / option_values | Size, Colour… |
| variants | id, product_id, sku (unique), option values, weight, track_inventory, allow_backorder |
| prices | variant_id, currency, amount, price_list_id (null = default), min_qty |
| categories / product_categories | Tree (parent_id) |
| inventory_levels | variant_id, location_id, on_hand, reserved |
| reservations | order_id, variant_id, location_id, qty, status, expires_at |
| carts / cart_lines | id, customer_id or anonymous token, currency, region; variant_id, qty |
| orders | id, number (human), customer_id/email, status, payment_status, fulfillment_status, currency, totals, addresses (snapshot), placed_at |
| order_lines | order_id, variant_id, sku, title, unit_price, qty, discount, tax_rate, tax, total (snapshot) |
| payments | order_id, provider, provider_ref, amount, status |
| refunds | payment_id, amount, reason, lines |
| shipments | order_id, carrier, tracking, status, lines |
| promotions | code (nullable for automatic), rules (jsonb), starts_at, ends_at, usage_limit, used |
| promotion_usages | promotion_id, order_id, customer_id |
