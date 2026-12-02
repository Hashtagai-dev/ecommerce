import type { PoolClient } from 'pg';

export class OutOfStockError extends Error {
  readonly code = 'OUT_OF_STOCK';
  constructor(readonly sku: string) {
    super(`Not enough stock for ${sku}`);
  }
}

const TTL_MINUTES = 15;

/** Must run inside the checkout transaction. */
export async function reserve(
  db: PoolClient,
  orderId: string,
  lines: { variantId: string; sku: string; locationId: string; quantity: number }[],
): Promise<void> {
  // Same order for every checkout: avoids deadlocks between two carts with the same items.
  const sorted = [...lines].sort((a, b) => (a.variantId + a.locationId).localeCompare(b.variantId + b.locationId));

  for (const line of sorted) {
    const result = await db.query(
      `UPDATE inventory_levels SET reserved = reserved + $3
       WHERE variant_id = $1 AND location_id = $2 AND on_hand - reserved >= $3`,
      [line.variantId, line.locationId, line.quantity],
    );
    if (result.rowCount === 0) throw new OutOfStockError(line.sku); // the transaction rolls back
    await db.query(
      `INSERT INTO reservations (id, order_id, variant_id, location_id, quantity, expires_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, now() + make_interval(mins => $5))`,
      [orderId, line.variantId, line.locationId, line.quantity, TTL_MINUTES],
    );
  }
}

/** Payment succeeded: stock leaves the warehouse. Safe to call twice. */
export async function commit(db: PoolClient, orderId: string): Promise<void> {
  await db.query(
    `WITH done AS (
       UPDATE reservations SET status = 'committed'
       WHERE order_id = $1 AND status = 'active' RETURNING variant_id, location_id, quantity)
     UPDATE inventory_levels i SET on_hand = i.on_hand - d.quantity, reserved = i.reserved - d.quantity
     FROM done d WHERE i.variant_id = d.variant_id AND i.location_id = d.location_id`,
    [orderId],
  );
}

/** Expired or canceled checkout. Run by a worker every minute for expired ones. */
export async function release(db: PoolClient, orderId: string): Promise<void> {
  await db.query(
    `WITH gone AS (
       UPDATE reservations SET status = 'released'
       WHERE order_id = $1 AND status = 'active' RETURNING variant_id, location_id, quantity)
     UPDATE inventory_levels i SET reserved = i.reserved - g.quantity
     FROM gone g WHERE i.variant_id = g.variant_id AND i.location_id = g.location_id`,
    [orderId],
  );
}
