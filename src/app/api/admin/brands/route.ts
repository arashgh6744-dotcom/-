import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { brandSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const brands = await prisma.brand.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(brandSchema, await readJson(request));
  if (error) return error;

  const slug = slugify(data.slug || data.nameEn || data.nameFa);
  if (!slug) {
    return NextResponse.json({ error: 'ساخت نامک ممکن نشد؛ نام انگلیسی را بررسی کنید.' }, { status: 400 });
  }

  try {
    const brand = await prisma.brand.create({
      data: {
        slug,
        nameFa: data.nameFa,
        nameEn: data.nameEn,
        logoUrl: data.logoUrl || null,
        country: data.country || null,
        description: data.description || null,
        isActive: data.isActive ?? true,
        sortOrder: data.sortOrder ?? 0,
      },
    });
    return NextResponse.json({ ok: true, id: brand.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}