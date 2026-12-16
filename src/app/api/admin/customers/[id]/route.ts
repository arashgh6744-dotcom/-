import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';

export const dynamic = 'force-dynamic';

const customerPatchSchema = z.object({ isActive: z.boolean() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(customerPatchSchema, await readJson(request));
  if (error) return error;

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user) {
    return NextResponse.json({ error: 'کاربر یافت نشد.' }, { status: 404 });
  }
  if (user.role === 'ADMIN') {
    return NextResponse.json(
      { error: 'امکان تغییر وضعیت حساب مدیران وجود ندارد.' },
      { status: 400 },
    );
  }

  try {
    await prisma.user.update({ where: { id }, data: { isActive: data.isActive } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}