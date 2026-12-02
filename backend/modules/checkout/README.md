# checkout module
Orchestrates the steps in `architecture/overview.md`. One DB transaction creates the order,
reserves stock and records promotion usage; the PSP call happens after commit (never hold a DB
transaction open while waiting for a network call). See `examples/checkout.service.ts`.
