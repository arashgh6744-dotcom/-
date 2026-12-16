import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { articleSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const articles = await prisma.article.findMany({
    orderBy: { publishedAt: 'desc' },
    include: { category: true },
  });
  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(articleSchema, await readJson(request));
  if (error) return error;

  const slug = slugify(data.slug || data.titleEn || data.titleFa);
  if (!slug) {
    return NextResponse.json({ error: 'ساخت نامک ممکن نشد.' }, { status: 400 });
  }

  try {
    const article = await prisma.article.create({
      data: {
        slug,
        titleFa: data.titleFa,
        titleEn: data.titleEn || null,
        excerpt: data.excerpt,
        body: data.body,
        author: data.author,
        readingTime: data.readingTime ?? 5,
        categoryId: data.categoryId || null,
        isPublished: data.isPublished ?? true,
      },
    });
    return NextResponse.json({ ok: true, id: article.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}