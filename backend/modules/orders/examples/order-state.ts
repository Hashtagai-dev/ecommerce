export type OrderStatus = 'pending_payment' | 'paid' | 'fulfilled' | 'completed' | 'canceled' | 'expired';

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'canceled', 'expired'],
  paid: ['fulfilled', 'canceled'],
  fulfilled: ['completed'],
  completed: [],
  canceled: [],
  expired: [],
};

export class InvalidTransitionError extends Error {
  readonly code = 'INVALID_ORDER_TRANSITION';
}

export function transition(from: OrderStatus, to: OrderStatus): OrderStatus {
  if (!TRANSITIONS[from].includes(to)) {
    throw new InvalidTransitionError(`Order cannot go from ${from} to ${to}`);
  }
  return to;
}

/** Use with a conditional UPDATE so two workers cannot both apply the same transition. */
export const transitionSql = `
  UPDATE orders SET status = $3 WHERE id = $1 AND status = $2 RETURNING id`;
