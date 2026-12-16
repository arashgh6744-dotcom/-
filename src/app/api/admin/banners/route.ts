import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { bannerSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(bannerSchema, await readJson(request));
  if (error) return error;

  try {
    const banner = await prisma.banner.create({
      data: {
        title: data.title,
        subtitle: data.subtitle || null,
        badge: data.badge || null,
        ctaLabel: data.ctaLabel,
        ctaUrl: data.ctaUrl,
        imageUrl: data.imageUrl || null,
        imageMobile: data.imageMobile || null,
        tone: data.tone || 'orange',
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
    return NextResponse.json({ ok: true, id: banner.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}