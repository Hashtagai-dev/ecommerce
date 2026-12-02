# inventory module
Implements ADR 001. `examples/reservations.ts` has reserve, commit and release.
Tests: 50 concurrent checkouts for the last 10 units → exactly 10 succeed; expiry releases stock;
commit is idempotent.
