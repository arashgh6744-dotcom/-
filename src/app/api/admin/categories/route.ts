import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { categorySchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(categorySchema, await readJson(request));
  if (error) return error;

  const slug = slugify(data.slug || data.nameFa);
  if (!slug) {
    return NextResponse.json({ error: 'ساخت نامک ممکن نشد.' }, { status: 400 });
  }

  try {
    const category = await prisma.category.create({
      data: {
        slug,
        nameFa: data.nameFa,
        nameEn: data.nameEn || null,
        parentId: data.parentId || null,
        sortOrder: data.sortOrder ?? 0,
        isVisible: data.isVisible ?? true,
      },
    });
    return NextResponse.json({ ok: true, id: category.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}