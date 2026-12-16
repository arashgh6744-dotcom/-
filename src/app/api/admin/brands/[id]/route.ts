import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { brandSchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(brandSchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.BrandUncheckedUpdateInput = {};
  if (data.nameFa !== undefined) u.nameFa = data.nameFa;
  if (data.nameEn !== undefined) u.nameEn = data.nameEn;
  if (data.logoUrl !== undefined) u.logoUrl = data.logoUrl || null;
  if (data.country !== undefined) u.country = data.country || null;
  if (data.description !== undefined) u.description = data.description || null;
  if (data.isActive !== undefined) u.isActive = data.isActive;
  if (data.sortOrder !== undefined) u.sortOrder = data.sortOrder;
  if (data.slug) u.slug = slugify(data.slug);

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  try {
    await prisma.brand.update({ where: { id }, data: u });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.brand.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}