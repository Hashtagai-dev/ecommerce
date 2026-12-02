import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

import { computeTotals } from '../../../shared/totals.js';
import { reserve } from '../../inventory/examples/reservations.js';

interface PaymentProvider {
  createIntent(input: { amount: bigint; currency: string; orderId: string; idempotencyKey: string }): Promise<{ clientSecret: string; ref: string }>;
}

interface PricedCart {
  id: string;
  email: string;
  currency: string;
  lines: { variantId: string; sku: string; title: string; locationId: string; quantity: number; unitPrice: bigint; taxRate: number; discount: bigint }[];
  shipping: bigint;
  shippingTaxRate: number;
  shippingAddress: object;
  billingAddress: object;
}

export class CheckoutService {
  constructor(
    private readonly pool: Pool,
    private readonly payments: PaymentProvider,
    private readonly priceCart: (cartId: string) => Promise<PricedCart>, // recalculates server-side
  ) {}

  async checkout(cartId: string, idempotencyKey: string) {
    const cart = await this.priceCart(cartId);
    const totals = computeTotals(cart.lines, cart.shipping, cart.shippingTaxRate);
    const checkoutKey = `${cartId}:${idempotencyKey}`;

    const db = await this.pool.connect();
    let orderId: string;
    try {
      await db.query('BEGIN');
      const existing = await db.query('SELECT id FROM orders WHERE checkout_key = $1', [checkoutKey]);
      if (existing.rowCount) {
        orderId = existing.rows[0].id; // retry of the same checkout
      } else {
        orderId = randomUUID();
        await db.query(
          `INSERT INTO orders (id, email, status, payment_status, fulfillment_status, currency, subtotal,
             discount_total, shipping_total, tax_total, total, shipping_address, billing_address, checkout_key)
           VALUES ($1,$2,'pending_payment','pending','unfulfilled',$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          [orderId, cart.email, cart.currency, totals.subtotal, totals.discountTotal, totals.shippingTotal,
           totals.taxTotal, totals.total, cart.shippingAddress, cart.billingAddress, checkoutKey],
        );
        for (const [index, line] of cart.lines.entries()) {
          const t = totals.lines[index];
          await db.query(
            `INSERT INTO order_lines (id, order_id, variant_id, sku, title, unit_price, quantity, discount, tax_rate, tax, total)
             VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
            [orderId, line.variantId, line.sku, line.title, line.unitPrice, line.quantity, t.discount, line.taxRate, t.tax, t.total],
          );
        }
        await reserve(db, orderId, cart.lines);
      }
      await db.query('COMMIT');
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }

    // Outside the transaction. The PSP idempotency key makes a retry return the same intent.
    const intent = await this.payments.createIntent({
      amount: totals.total,
      currency: cart.currency,
      orderId,
      idempotencyKey: `order:${orderId}`,
    });
    return { orderId, clientSecret: intent.clientSecret };
  }
}
