# Anti-patterns

| Common mistake | Do this instead |
|---|---|
| `price` as float | Integer minor units + currency |
| Order lines pointing to the live product price | Snapshot name, SKU, unit price, tax and discount on the order line |
| `SELECT stock` then `UPDATE stock = stock - 1` | One conditional `UPDATE … WHERE available >= qty` or a reservation row, inside a transaction |
| Decrementing stock when the item is added to the cart | Reserve at checkout with a TTL; commit on payment |
| Marking the order paid on the success redirect | Webhook (or server retrieve of the payment intent) decides |
| One `status` column for payment, fulfilment and order | Separate statuses; order status derived from them |
| Discounts coded as `if (coupon === 'BLACKFRIDAY')` | Promotion rules as data: conditions + actions |
| Product with one price and no variants | Product → variants (SKU) with option values (size, colour) |
| Calculating tax with a fixed rate in code | Tax service/provider by address; store the rate used on the order |
| Synchronous emails and search indexing in checkout | Outbox + workers |
| Deleting products used by orders | Archive (soft delete); orders keep their snapshot |
