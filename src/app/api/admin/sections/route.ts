import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { sectionSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const sections = await prisma.homepageSection.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ sections });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(sectionSchema, await readJson(request));
  if (error) return error;

  try {
    const section = await prisma.homepageSection.create({
      data: {
        key: data.key,
        title: data.title,
        subtitle: data.subtitle || null,
        isActive: data.isActive ?? true,
        sortOrder: data.sortOrder ?? 0,
      },
    });
    return NextResponse.json({ ok: true, id: section.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}