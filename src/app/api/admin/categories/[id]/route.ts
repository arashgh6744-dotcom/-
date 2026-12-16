import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { categorySchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(categorySchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.CategoryUncheckedUpdateInput = {};
  if (data.nameFa !== undefined) u.nameFa = data.nameFa;
  if (data.nameEn !== undefined) u.nameEn = data.nameEn || null;
  if (data.parentId !== undefined) u.parentId = data.parentId || null;
  if (data.sortOrder !== undefined) u.sortOrder = data.sortOrder;
  if (data.isVisible !== undefined) u.isVisible = data.isVisible;
  if (data.slug) u.slug = slugify(data.slug);

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  // avoid self-parenting
  if (u.parentId === id) u.parentId = null;

  try {
    await prisma.category.update({ where: { id }, data: u });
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
    // detach children first so nothing silently disappears from navigation
    await prisma.category.updateMany({ where: { parentId: id }, data: { parentId: null } });
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}