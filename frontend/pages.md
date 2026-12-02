# Pages

## Storefront (SSR/SSG for SEO)
| Page | Notes |
|---|---|
| Home, category, collection | Server-rendered; filters in the URL; cursor pagination |
| Product `/products/{handle}` | Variant picker updates URL (`?variant=`); structured data (schema.org Product, Offer); "only N left" is optional and approximate |
| Search | Instant results; typo tolerance from the search engine |
| Cart (drawer + page) | Quantity changes optimistic, reconciled with the server response |
| Checkout | Few steps: contact → shipping → payment; address autocomplete; guest checkout allowed; PSP hosted fields |
| Order confirmation | "Processing payment" until the webhook confirms; then order number |
| Account | Orders, addresses, returns |

## Admin
Products (bulk edit, variants matrix, media), inventory by location with adjustment reasons,
orders (timeline of events, capture, refund lines, create shipment), promotions builder,
customers, reports (sales, top products, conversion).

## Performance
Images through a CDN with resizing and modern formats; product listing cached at the edge and
revalidated on product change; Core Web Vitals budgets on product and checkout pages.
