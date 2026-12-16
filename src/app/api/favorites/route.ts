import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ids: [] });
  const rows = await prisma.favorite.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });
  return NextResponse.json({ ids: rows.map((r) => r.productId) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'برای این کار باید وارد شوید.' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const productId = typeof body?.productId === 'string' ? body.productId : null;
  if (!productId) return NextResponse.json({ error: 'محصول نامعتبر است.' }, { status: 400 });

  const existing = await prisma.favorite.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
  } else {
    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });
    await prisma.favorite.create({ data: { userId: user.id, productId } });
  }

  const rows = await prisma.favorite.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });
  return NextResponse.json({ ids: rows.map((r) => r.productId), active: !existing });
}
