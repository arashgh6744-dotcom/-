import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { bannerSchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(bannerSchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.BannerUncheckedUpdateInput = {};
  if (data.title !== undefined) u.title = data.title;
  if (data.subtitle !== undefined) u.subtitle = data.subtitle || null;
  if (data.badge !== undefined) u.badge = data.badge || null;
  if (data.ctaLabel !== undefined) u.ctaLabel = data.ctaLabel;
  if (data.ctaUrl !== undefined) u.ctaUrl = data.ctaUrl;
  if (data.imageUrl !== undefined) u.imageUrl = data.imageUrl || null;
  if (data.imageMobile !== undefined) u.imageMobile = data.imageMobile || null;
  if (data.tone !== undefined && data.tone) u.tone = data.tone;
  if (data.sortOrder !== undefined) u.sortOrder = data.sortOrder;
  if (data.isActive !== undefined) u.isActive = data.isActive;

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  try {
    await prisma.banner.update({ where: { id }, data: u });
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
    await prisma.banner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}