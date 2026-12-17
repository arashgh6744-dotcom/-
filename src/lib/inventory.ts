import 'server-only';
import { Prisma, type Order } from '@prisma/client';
import { prisma } from './prisma';
import { RESERVATION_MINUTES } from './weights';
import { verifyOrderPayments } from './zarinpal';

/**
 * Gram-based inventory, reservations and the audit trail.
 *
 * Rules encoded here (and nowhere else):
 *  - Adding to the cart never holds stock.
 *  - Entering checkout holds stock for 15 minutes (Reservation, ACTIVE).
 *  - A verified payment converts the reservation into a sale exactly once.
 *  - A cancelled/returned order never restores stock; only an admin approval does.
 *
 * Concurrency: every mutation locks the affected product rows with
 * `SELECT ... FOR UPDATE` inside one transaction, so two checkouts competing for
 * the last grams cannot both succeed.
 */

const RESERVATION_TTL_MS = RESERVATION_MINUTES * 60 * 1000;

type Db = Prisma.TransactionClient | typeof prisma;

/** Grams currently held by live (unexpired, ACTIVE) reservations. */
export async function reservedGrams(
  db: Db,
  productIds: string[],
  excludeReservationId?: string,
): Promise<Map<string, number>> {
  if (productIds.length === 0) return new Map();
  const rows = await db.$queryRaw<Array<{ productId: string; grams: number }>>(Prisma.sql`
    SELECT ri."productId" AS "productId", SUM(ri.grams)::int AS grams
    FROM "ReservationItem" ri
    JOIN "Reservation" r ON r.id = ri."reservationId"
    WHERE r.status = 'ACTIVE'
      AND r."expiresAt" > now()
      AND ri."productId" IN (${Prisma.join(productIds)})
      ${excludeReservationId ? Prisma.sql`AND r.id <> ${excludeReservationId}` : Prisma.empty}
    GROUP BY ri."productId"
  `);
  return new Map(rows.map((r) => [r.productId, Number(r.grams)]));
}

/** Sellable grams per product = physical stock − live reservations. */
export async function availability(productIds: string[]): Promise<Map<string, number>> {
  if (productIds.length === 0) return new Map();
  const [products, reserved] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, stockGrams: true },
    }),
    reservedGrams(prisma, productIds),
  ]);
  return new Map(
    products.map((p) => [p.id, Math.max(0, p.stockGrams - (reserved.get(p.id) ?? 0))]),
  );
}

export type ReserveLine = { productId: string; nameFa: string; grams: number };

export type ReserveResult =
  | { ok: true; reservationId: string; expiresAt: string; available: Record<string, number> }
  | { ok: false; error: string; available?: Record<string, number> };

/**
 * Create or refresh the single reservation belonging to a cart.
 * Idempotent on `token`: refreshing checkout reuses the live reservation and its
 * original expiry instead of creating a second hold.
 */
export async function reserveForCart(input: {
  token: string;
  cartId: string;
  items: ReserveLine[];
}): Promise<ReserveResult> {
  const lines = input.items.filter((i) => i.grams > 0);
  if (lines.length === 0) return { ok: false, error: 'سبد خرید خالی است.' };

  await releaseExpiredReservations();

  const productIds = [...new Set(lines.map((l) => l.productId))];

  try {
    return await prisma.$transaction(
      async (tx) => {
        // Row-level lock: concurrent checkouts for the same fragrance serialize here.
        await tx.$queryRaw(
          Prisma.sql`SELECT id FROM "Product" WHERE id IN (${Prisma.join(productIds)}) ORDER BY id FOR UPDATE`,
        );

        const existing = await tx.reservation.findUnique({
          where: { token: input.token },
          include: { items: true },
        });

        const [products, reserved] = await Promise.all([
          tx.product.findMany({
            where: { id: { in: productIds } },
            select: { id: true, nameFa: true, stockGrams: true },
          }),
          reservedGrams(tx, productIds, existing?.id),
        ]);

        const available = new Map<string, number>();
        for (const product of products) {
          available.set(product.id, Math.max(0, product.stockGrams - (reserved.get(product.id) ?? 0)));
        }

        for (const line of lines) {
          const free = available.get(line.productId) ?? 0;
          if (line.grams > free) {
            return {
              ok: false as const,
              error: `موجودی «${line.nameFa}» کافی نیست. موجودی قابل خرید: ${free} گرم.`,
              available: Object.fromEntries(available),
            };
          }
        }

        const stillLive = existing && existing.status === 'ACTIVE' && existing.expiresAt > new Date();
        const expiresAt = stillLive ? existing.expiresAt : new Date(Date.now() + RESERVATION_TTL_MS);

        const reservation = existing
          ? await tx.reservation.update({
              where: { id: existing.id },
              data: {
                status: 'ACTIVE',
                cartId: input.cartId,
                expiresAt,
                items: {
                  deleteMany: {},
                  create: lines.map((l) => ({ productId: l.productId, grams: l.grams })),
                },
              },
            })
          : await tx.reservation.create({
              data: {
                token: input.token,
                cartId: input.cartId,
                expiresAt,
                items: { create: lines.map((l) => ({ productId: l.productId, grams: l.grams })) },
              },
            });

        return {
          ok: true as const,
          reservationId: reservation.id,
          expiresAt: expiresAt.toISOString(),
          available: Object.fromEntries(available),
        };
      },
      { timeout: 20000 },
    );
  } catch {
    return { ok: false, error: 'ثبت رزرو موجودی ممکن نشد. لطفاً دوباره تلاش کنید.' };
  }
}

async function deduct(
  tx: Prisma.TransactionClient,
  productId: string,
  grams: number,
  reason: string,
  extra: { orderId?: string | null; reservationId?: string | null; adminId?: string | null; note?: string },
) {
  const current = await tx.product.findUnique({
    where: { id: productId },
    select: { stockGrams: true },
  });
  if (!current) return;
  const next = Math.max(0, current.stockGrams - grams);
  await tx.product.update({
    where: { id: productId },
    data: { stockGrams: next, soldCount: { increment: 1 } },
  });
  await tx.inventoryTransaction.create({
    data: {
      productId,
      change: -(current.stockGrams - next),
      balanceAfter: next,
      reason,
      orderId: extra.orderId ?? null,
      reservationId: extra.reservationId ?? null,
      adminId: extra.adminId ?? null,
      note: extra.note ?? null,
    },
  });
}

/**
 * Turn an ACTIVE reservation into a sale. The status transition is the guard:
 * only one caller can flip ACTIVE → CONSUMED, so stock is deducted once.
 */
export async function consumeReservation(
  reservationId: string,
  orderNumber: string,
  orderId?: string | null,
): Promise<{ consumed: boolean }> {
  return prisma.$transaction(
    async (tx) => {
      const flipped = await tx.reservation.updateMany({
        where: { id: reservationId, status: 'ACTIVE' },
        data: { status: 'CONSUMED' },
      });
      if (flipped.count !== 1) return { consumed: false };

      const items = await tx.reservationItem.findMany({ where: { reservationId } });
      const productIds = items.map((i) => i.productId);
      if (productIds.length) {
        await tx.$queryRaw(
          Prisma.sql`SELECT id FROM "Product" WHERE id IN (${Prisma.join(productIds)}) ORDER BY id FOR UPDATE`,
        );
      }
      for (const item of items) {
        await deduct(tx, item.productId, item.grams, 'sale', {
          orderId,
          reservationId,
          note: `فروش سفارش ${orderNumber}`,
        });
      }
      return { consumed: true };
    },
    { timeout: 20000 },
  );
}

/** Fallback deduction for orders whose reservation was already released. */
async function deductOrderItems(order: Order & { items: Array<{ productId: string | null; grams: number; variantId: string | null }> }, orderNumber: string) {
  await prisma.$transaction(
    async (tx) => {
      for (const item of order.items) {
        let productId = item.productId;
        if (!productId && item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            select: { productId: true },
          });
          productId = variant?.productId ?? null;
        }
        if (!productId || item.grams <= 0) continue;
        await deduct(tx, productId, item.grams, 'sale', {
          orderId: order.id,
          note: `فروش سفارش ${orderNumber}`,
        });
      }
    },
    { timeout: 20000 },
  );
}

/**
 * Mark an order paid and settle its stock exactly once.
 * A duplicate gateway callback finds the order already PAID and does nothing.
 */
export async function settlePaidOrder(orderId: string): Promise<{ settled: boolean }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, reservation: true, payments: true },
  });
  if (!order) return { settled: false };

  const terminal = ['DELIVERED', 'SHIPPED', 'READY_TO_SHIP', 'PROCESSING'];
  const guard = await prisma.order.updateMany({
    where: { id: orderId, paymentStatus: { not: 'PAID' } },
    data: {
      paymentStatus: 'PAID',
      status: terminal.includes(order.status) ? order.status : 'PAID',
    },
  });
  if (guard.count === 0) return { settled: false };

  if (order.reservation && order.reservation.status === 'ACTIVE') {
    await consumeReservation(order.reservation.id, order.orderNumber, order.id);
  } else if (order.reservation && order.reservation.status === 'CONSUMED') {
    // already deducted by an earlier settlement
  } else {
    await deductOrderItems(order, order.orderNumber);
  }
  return { settled: true };
}

/**
 * Release expired reservations — but only after checking the real payment state.
 * A browser closing or a frontend timer finishing is never enough.
 */
export async function releaseExpiredReservations(): Promise<number> {
  const expired = await prisma.reservation.findMany({
    where: { status: 'ACTIVE', expiresAt: { lt: new Date() } },
    include: { order: { include: { payments: true } } },
    take: 50,
  });

  let released = 0;
  for (const reservation of expired) {
    const order = reservation.order;
    if (order) {
      if (order.paymentStatus === 'PAID') {
        await consumeReservation(reservation.id, order.orderNumber, order.id);
        continue;
      }
      // Delayed gateway callback: verify directly before giving the grams back.
      const verified = await verifyOrderPayments(order.payments);
      if (verified.paid) {
        await settlePaidOrder(order.id);
        await consumeReservation(reservation.id, order.orderNumber, order.id);
        continue;
      }
    }
    const flipped = await prisma.reservation.updateMany({
      where: { id: reservation.id, status: 'ACTIVE' },
      data: { status: 'EXPIRED' },
    });
    released += flipped.count;
  }
  return released;
}

/**
 * Administrator-approved stock restoration. Cancelling or refunding an order
 * never calls this — a human must approve it, and it can only run once.
 */
export async function restockOrder(
  orderId: string,
  adminId: string,
  reason: string,
): Promise<{ ok: true; restoredGrams: number } | { ok: false; error: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return { ok: false, error: 'سفارش یافت نشد.' };

  return prisma.$transaction(
    async (tx) => {
      const guard = await tx.order.updateMany({
        where: { id: orderId, restockApprovedAt: null },
        data: { restockApprovedAt: new Date(), restockApprovedBy: adminId, restockNote: reason },
      });
      if (guard.count !== 1) {
        return { ok: false as const, error: 'بازگشت موجودی این سفارش قبلاً تأیید شده است.' };
      }

      let restored = 0;
      for (const item of order.items) {
        let productId = item.productId;
        if (!productId && item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            select: { productId: true },
          });
          productId = variant?.productId ?? null;
        }
        if (!productId || item.grams <= 0) continue;

        const product = await tx.product.update({
          where: { id: productId },
          data: { stockGrams: { increment: item.grams } },
          select: { stockGrams: true },
        });
        await tx.inventoryTransaction.create({
          data: {
            productId,
            change: item.grams,
            balanceAfter: product.stockGrams,
            reason: 'approved_return',
            orderId: order.id,
            adminId,
            note: reason,
          },
        });
        restored += item.grams;
      }
      return { ok: true as const, restoredGrams: restored };
    },
    { timeout: 20000 },
  );
}

/** Manual stock adjustment from the admin inventory screen. */
export async function adjustStock(input: {
  productId: string;
  nextGrams: number;
  reason: string;
  adminId: string;
  note?: string | null;
}) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: input.productId },
      select: { stockGrams: true },
    });
    if (!product) return { ok: false as const, error: 'محصول یافت نشد.' };

    const change = input.nextGrams - product.stockGrams;
    if (change === 0) return { ok: true as const, change: 0, stockGrams: product.stockGrams };

    const updated = await tx.product.update({
      where: { id: input.productId },
      data: { stockGrams: input.nextGrams },
      select: { stockGrams: true },
    });
    await tx.inventoryTransaction.create({
      data: {
        productId: input.productId,
        change,
        balanceAfter: updated.stockGrams,
        reason: 'manual_adjustment',
        adminId: input.adminId,
        note: input.note ? `${input.reason} — ${input.note}` : input.reason,
      },
    });
    return { ok: true as const, change, stockGrams: updated.stockGrams };
  });
}
