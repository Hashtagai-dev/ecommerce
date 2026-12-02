# 002: Payment intents and webhooks

## Decision
- Create a payment intent (or session) for the order total, with `metadata.order_id` and an
  idempotency key `order:{id}:attempt:{n}`.
- Client confirms with the PSP's hosted UI. The return URL only shows a "processing" page.
- PSP webhooks (`payment_intent.succeeded`, `…payment_failed`, `charge.refunded`) update `payments`
  and drive the order state, deduplicated by event id.
- Authorize-then-capture for physical goods when the PSP supports it: capture on shipment.
- Refunds go through the PSP API and are recorded as `refunds` rows linked to order lines.

## Local gateways
Gateways without webhooks: poll the payment status from a worker until final, with the same state
transitions. Keep the gateway behind a `PaymentProvider` interface.
