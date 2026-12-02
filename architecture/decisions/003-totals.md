# 003: One totals calculator

All totals (subtotal, discounts, shipping, tax, total) are computed by one pure function from
lines, promotions, shipping rate and tax rates. Cart, checkout and order use the same function;
the order stores its result. Rounding: per line, half-even, in minor units. The function is
covered by table tests (including discounts larger than the subtotal, free shipping and tax-inclusive prices).
