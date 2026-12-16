import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { settingsSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

const TEXT_FIELDS = [
  'storeName',
  'tagline',
  'taglineFa',
  'logoText',
  'phone',
  'email',
  'address',
  'workingHours',
  'instagram',
  'telegram',
  'whatsapp',
  'aboutText',
  'shippingNote',
  'returnPolicyFa',
] as const;

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } });
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(settingsSchema, await readJson(request));
  if (error) return error;

  const text: Partial<Record<(typeof TEXT_FIELDS)[number], string>> = {};
  for (const key of TEXT_FIELDS) {
    const value = data[key];
    if (value !== undefined) text[key] = value || '';
  }

  const fields: Prisma.SiteSettingsUncheckedUpdateInput = { ...text };
  if (data.freeShippingThreshold !== undefined) {
    fields.freeShippingThreshold = data.freeShippingThreshold;
  }

  try {
    await prisma.siteSettings.upsert({
      where: { id: 'singleton' },
      update: fields,
      create: {
        id: 'singleton',
        storeName: '',
        aboutText: '',
        returnPolicyFa: '',
        freeShippingThreshold: data.freeShippingThreshold ?? 0,
        ...text,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}