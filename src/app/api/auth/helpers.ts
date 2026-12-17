import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { CART_COOKIE } from '@/lib/cart';

const CART_COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 60,
};

/**
 * After login/register: if the visitor carries a guest cart cookie, fold its
 * items into the user's own cart (or claim the guest cart as theirs).
 * Quantities are summed per variant and capped at the variant's stock.
 * The guest cart is removed and the cookie is re-pointed at the survivor.
 */
export async function attachGuestCartToUser(userId: string) {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;
  if (!token) return;

  const guestCart = await prisma.cart.findUnique({
    where: { token },
    include: { items: true },
  });
  if (!guestCart) return;
  // Already the user's cart — nothing to merge.
  if (guestCart.userId === userId) return;
  // Cookie points at another account's cart — never touch it.
  if (guestCart.userId && guestCart.userId !== userId) return;

  const userCart = await prisma.cart.findFirst({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });

  // No existing cart: the guest cart simply becomes the user's cart.
  if (!userCart) {
    await prisma.cart.update({ where: { id: guestCart.id }, data: { userId } });
    return;
  }
  if (userCart.id === guestCart.id) return;

  for (const item of guestCart.items) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      select: { id: true, grams: true, product: { select: { stockGrams: true } } },
    });
    if (!variant || variant.grams <= 0) continue;

    // The four weights share one gram balance; checkout re-validates the total.
    const cap = Math.floor(variant.product.stockGrams / variant.grams);
    if (cap < 1) continue;

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
    });
    const mergedQty = Math.min((existing?.quantity ?? 0) + item.quantity, cap);
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.max(mergedQty, 1) },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: userCart.id, variantId: item.variantId, quantity: mergedQty },
      });
    }
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
  store.set(CART_COOKIE, userCart.token, CART_COOKIE_OPTS);
}
