import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { sectionSchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(sectionSchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.HomepageSectionUncheckedUpdateInput = {};
  if (data.key !== undefined && data.key) u.key = data.key;
  if (data.title !== undefined) u.title = data.title;
  if (data.subtitle !== undefined) u.subtitle = data.subtitle || null;
  if (data.isActive !== undefined) u.isActive = data.isActive;
  if (data.sortOrder !== undefined) u.sortOrder = data.sortOrder;

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  try {
    await prisma.homepageSection.update({ where: { id }, data: u });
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
    await prisma.homepageSection.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}