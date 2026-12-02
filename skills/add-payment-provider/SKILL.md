---
name: add-payment-provider
description: Integrate a new payment gateway behind the PaymentProvider interface, with webhooks or polling, idempotency and refunds.
---

# Add a payment provider
1. Implement `PaymentProvider`: createIntent, retrieve, capture, refund. Map the provider statuses to `payments.status`.
2. Pass an idempotency key on create/capture/refund when the provider supports it; otherwise store a request id and check before retrying.
3. Webhooks: verify signature, store by event id, process in a worker. No webhooks: poll pending payments from a worker with backoff until final.
4. The order becomes `paid` only from a confirmed status, never from the redirect.
5. Tests: success, failure, duplicate notification, refund partial and full, timeout during create.
