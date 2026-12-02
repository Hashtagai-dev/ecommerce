# infra/
| Process | Role |
|---|---|
| store-api / admin-api | Stateless |
| storefront | SSR with CDN caching |
| workers | Outbox, reservation expiry (every minute), search indexing, emails, PSP polling for local gateways |
| PostgreSQL | Primary + PITR backups |
| Search | Postgres full text first; Meilisearch/Typesense when catalog or traffic grows |
| Object storage + CDN | Product media |

Monitor: checkout conversion and errors, payment failures by reason, out-of-stock errors,
reservation expiry lag, webhook lag, orders stuck in `pending_payment`.
