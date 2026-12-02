# promotions module
A promotion = conditions + actions, stored as data.

```json
{
  "code": "WELCOME10",
  "conditions": [{ "type": "min_subtotal", "amount": 5000 }, { "type": "first_order" }],
  "actions": [{ "type": "percent_off_order", "percent": 10, "max_amount": 3000 }],
  "usage_limit": 1000, "per_customer_limit": 1, "stackable": false
}
```
Condition types: min_subtotal, product_in, category_in, customer_group, first_order, date_range.
Action types: percent_off_order, amount_off_order, percent_off_lines, free_shipping, buy_x_get_y.
Order discounts are allocated to lines (`allocateDiscount`) so refunds and taxes stay correct.
Usage is counted in the order transaction with a conditional update (`used < usage_limit`).
