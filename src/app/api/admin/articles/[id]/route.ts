import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { articleSchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(articleSchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.ArticleUncheckedUpdateInput = {};
  if (data.titleFa !== undefined) u.titleFa = data.titleFa;
  if (data.titleEn !== undefined) u.titleEn = data.titleEn || null;
  if (data.excerpt !== undefined) u.excerpt = data.excerpt;
  if (data.body !== undefined) u.body = data.body;
  if (data.author !== undefined) u.author = data.author;
  if (data.readingTime !== undefined) u.readingTime = data.readingTime;
  if (data.categoryId !== undefined) u.categoryId = data.categoryId || null;
  if (data.isPublished !== undefined) u.isPublished = data.isPublished;
  if (data.slug) u.slug = slugify(data.slug);

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  try {
    await prisma.article.update({ where: { id }, data: u });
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
    await prisma.article.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}