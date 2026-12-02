---
name: add-promotion-type
description: Add a new promotion condition or action (e.g. buy X get Y, tiered discount) to the rules engine with correct allocation and tests.
---

# Add a promotion condition or action
1. Define the JSON shape and validation.
2. Implement it as a pure function over the priced cart; actions return line-level discounts.
3. Allocate order-level amounts with `allocateDiscount` so line totals never go negative.
4. Decide stacking with existing promotions.
5. Table tests: edge amounts, multiple currencies, discount larger than subtotal, refunds after discount.
