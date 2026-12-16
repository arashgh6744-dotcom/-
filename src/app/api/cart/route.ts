import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getOrCreateCart, readCart, summariseCart } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const addSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

export async function GET() {
  const cart = await readCart();
  const summary = summariseCart(cart);
  return NextResponse.json({
    count: summary.count,
    subtotal: summary.subtotal,
    savings: summary.savings,
    lines: summary.lines,
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 400 });
  }

  const user = await getCurrentUser();
  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId },
    include: { product: { select: { isActive: true } } },
  });

  if (!variant || !variant.isActive || !variant.product.isActive) {
    return NextResponse.json({ error: 'این محصول در دسترس نیست.' }, { status: 404 });
  }
  if (variant.stock <= 0) {
    return NextResponse.json({ error: 'موجودی این محصول تمام شده است.' }, { status: 409 });
  }

  const cart = await getOrCreateCart(user?.id);
  const existing = cart.items.find((i) => i.variantId === variant.id);
  const nextQty = Math.min((existing?.quantity ?? 0) + parsed.data.quantity, variant.stock);

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQty } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, variantId: variant.id, quantity: nextQty },
    });
  }

  const fresh = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: { variant: { include: { product: { include: { brand: true } } } } },
      },
    },
  });
  const summary = summariseCart(fresh as never);
  return NextResponse.json({ count: summary.count, subtotal: summary.subtotal });
}

const updateSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 400 });

  const cart = await readCart();
  if (!cart) return NextResponse.json({ error: 'سبد خرید خالی است.' }, { status: 404 });

  const item = cart.items.find((i) => i.id === parsed.data.itemId);
  if (!item) return NextResponse.json({ error: 'آیتم یافت نشد.' }, { status: 404 });

  const qty = Math.min(parsed.data.quantity, Math.max(1, item.variant.stock));
  await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: qty } });

  const fresh = await readCart();
  const summary = summariseCart(fresh);
  return NextResponse.json({ count: summary.count, subtotal: summary.subtotal });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get('itemId');
  const cart = await readCart();
  if (!cart) return NextResponse.json({ count: 0, subtotal: 0 });

  if (itemId === 'all') {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  } else if (itemId) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, id: itemId } });
  }

  const fresh = await readCart();
  const summary = summariseCart(fresh);
  return NextResponse.json({ count: summary.count, subtotal: summary.subtotal });
}
