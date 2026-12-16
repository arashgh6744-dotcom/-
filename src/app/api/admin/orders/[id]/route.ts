import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, toFaDigits } from '@/lib/persian';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';

export const dynamic = 'force-dynamic';

const orderPatchSchema = z.object({
  status: z
    .enum([
      'PENDING_PAYMENT',
      'PAID',
      'PROCESSING',
      'READY_TO_SHIP',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
      'RETURNED',
    ])
    .optional(),
  paymentStatus: z.enum(['UNPAID', 'PAID', 'REFUNDED', 'FAILED']).optional(),
  trackingCode: z.string().nullable().optional(),
  adminNote: z.string().nullable().optional(),
});

function historyLine(text: string): string {
  const now = new Date();
  const time = toFaDigits(
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
  );
  return `[${formatFaDate(now)} - ${time}] ${text}`;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(orderPatchSchema, await readJson(request));
  if (error) return error;

  const existing = await prisma.order.findUnique({
    where: { id },
    select: { id: true, status: true, adminNote: true },
  });
  if (!existing) {
    return NextResponse.json({ error: 'سفارش یافت نشد.' }, { status: 404 });
  }

  try {
    const lines: string[] = [];

    if (data.status !== undefined && data.status !== existing.status) {
      lines.push(
        historyLine(`وضعیت سفارش از «${ORDER_STATUS_LABEL[existing.status]}» به «${ORDER_STATUS_LABEL[data.status]}» تغییر کرد.`),
      );
    }

    const noteFromClient = data.adminNote === undefined ? undefined : data.adminNote || null;
    let adminNote: string | null;
    if (lines.length) {
      const base = (noteFromClient !== undefined ? noteFromClient : existing.adminNote) ?? '';
      adminNote = [base, ...lines].filter(Boolean).join('\n');
    } else {
      adminNote = noteFromClient !== undefined ? noteFromClient : existing.adminNote;
    }

    await prisma.order.update({
      where: { id },
      data: {
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.paymentStatus !== undefined ? { paymentStatus: data.paymentStatus } : {}),
        ...(data.trackingCode !== undefined ? { trackingCode: data.trackingCode || null } : {}),
        adminNote,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}