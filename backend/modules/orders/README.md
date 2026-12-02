# orders module
`examples/order-state.ts` defines allowed transitions. Every transition is written to
`order_events(order_id, from, to, actor, reason, at)` and emits an outbox event.
Rules: cannot fulfil before `paid` (unless payment terms); refunds cannot exceed captured amount;
cancel after shipment becomes a return.
