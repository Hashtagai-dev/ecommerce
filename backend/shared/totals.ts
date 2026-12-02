export interface LineInput {
  unitPrice: bigint;
  quantity: number;
  taxRate: number; // 0.14 = 14 %
  discount: bigint; // already allocated to this line
}

export interface Totals {
  lines: { subtotal: bigint; discount: bigint; tax: bigint; total: bigint }[];
  subtotal: bigint;
  discountTotal: bigint;
  shippingTotal: bigint;
  taxTotal: bigint;
  total: bigint;
}

/** Half-even rounding of value/scale, in minor units. */
function roundDiv(value: bigint, scale: bigint): bigint {
  const q = value / scale;
  const r = value % scale;
  const twice = 2n * (r < 0n ? -r : r);
  if (twice > scale || (twice === scale && q % 2n !== 0n)) return q + (value < 0n ? -1n : 1n);
  return q;
}

/** Tax-exclusive prices. Same function for cart, checkout and order (ADR 003). */
export function computeTotals(lines: LineInput[], shipping: bigint, shippingTaxRate: number): Totals {
  const computed = lines.map(({ unitPrice, quantity, taxRate, discount }) => {
    const subtotal = unitPrice * BigInt(quantity);
    const taxable = subtotal - (discount > subtotal ? subtotal : discount);
    const tax = roundDiv(taxable * BigInt(Math.round(taxRate * 10_000)), 10_000n);
    return { subtotal, discount: subtotal - taxable, tax, total: taxable + tax };
  });
  const shippingTax = roundDiv(shipping * BigInt(Math.round(shippingTaxRate * 10_000)), 10_000n);
  const sum = (pick: (line: (typeof computed)[number]) => bigint) => computed.reduce((acc, line) => acc + pick(line), 0n);

  const subtotal = sum((line) => line.subtotal);
  const discountTotal = sum((line) => line.discount);
  const taxTotal = sum((line) => line.tax) + shippingTax;
  return {
    lines: computed,
    subtotal,
    discountTotal,
    shippingTotal: shipping,
    taxTotal,
    total: subtotal - discountTotal + shipping + taxTotal,
  };
}

/** Spreads an order-level discount over lines proportionally; the remainder goes to the last line. */
export function allocateDiscount(lineSubtotals: bigint[], discount: bigint): bigint[] {
  const total = lineSubtotals.reduce((a, b) => a + b, 0n);
  if (total === 0n) return lineSubtotals.map(() => 0n);
  const capped = discount > total ? total : discount;
  const shares = lineSubtotals.map((value) => (capped * value) / total);
  const remainder = capped - shares.reduce((a, b) => a + b, 0n);
  shares[shares.length - 1] += remainder;
  return shares;
}
