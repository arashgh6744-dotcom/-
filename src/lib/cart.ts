import 'server-only';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

export const CART_COOKIE = 'aromist_cart';

export const cartInclude = {
  items: {
    orderBy: { createdAt: 'asc' as const },
    include: {
      variant: {
        include: {
          product: {
            include: {
              brand: { select: { nameFa: true, nameEn: true, slug: true } },
            },
          },
        },
      },
    },
  },
} as const;

export type CartWithItems = NonNullable<Awaited<ReturnType<typeof readCart>>>;

/** Read-only: safe in server components (never mutates cookies). */
export async function readCart() {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;
  if (!token) return null;
  return prisma.cart.findUnique({ where: { token }, include: cartInclude });
}

/** Route handlers only — creates the cart and its cookie when missing. */
export async function getOrCreateCart(userId?: string | null) {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;

  if (token) {
    const existing = await prisma.cart.findUnique({ where: { token }, include: cartInclude });
    if (existing) {
      if (userId && !existing.userId) {
        await prisma.cart.update({ where: { id: existing.id }, data: { userId } });
      }
      return existing;
    }
  }

  const created = await prisma.cart.create({
    data: { token: crypto.randomUUID(), userId: userId ?? null },
    include: cartInclude,
  });
  store.set(CART_COOKIE, created.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 60,
  });
  return created;
}

export type CartLine = {
  id: string;
  variantId: string;
  productId: string;
  quantity: number;
  productNameFa: string;
  productSlug: string;
  brandNameFa: string;
  /** Selected purchase weight in grams — one cart row per weight. */
  grams: number;
  pricePerGram: number;
  unitPrice: number;
  compareAtPrice: number | null;
  image: string | null;
  stockGrams: number;
  lineTotal: number;
};

export type CartSummary = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
  /** Total grams requested per product, for aggregated stock validation. */
  gramsByProduct: Record<string, number>;
};

export function summariseCart(cart: CartWithItems | null): CartSummary {
  if (!cart) return { lines: [], count: 0, subtotal: 0, savings: 0, gramsByProduct: {} };
  const lines: CartLine[] = cart.items.map((item) => {
    const v = item.variant;
    const p = v.product;
    return {
      id: item.id,
      variantId: v.id,
      productId: p.id,
      quantity: item.quantity,
      productNameFa: p.nameFa,
      productSlug: p.slug,
      brandNameFa: p.brand.nameFa,
      grams: v.grams,
      pricePerGram: p.pricePerGram,
      unitPrice: v.price,
      compareAtPrice: v.compareAtPrice,
      image: p.images?.[0] ?? null,
      stockGrams: p.stockGrams,
      lineTotal: v.price * item.quantity,
    };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const savings = lines.reduce(
    (s, l) => s + (l.compareAtPrice ? (l.compareAtPrice - l.unitPrice) * l.quantity : 0),
    0,
  );
  const gramsByProduct: Record<string, number> = {};
  for (const line of lines) {
    gramsByProduct[line.productId] = (gramsByProduct[line.productId] ?? 0) + line.grams * line.quantity;
  }
  return {
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    savings,
    gramsByProduct,
  };
}
