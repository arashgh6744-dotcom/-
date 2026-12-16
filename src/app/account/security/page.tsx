import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatFaDate } from '@/lib/persian';
import { PasswordForm } from './PasswordForm';

export const metadata: Metadata = { title: 'امنیت حساب' };
export const dynamic = 'force-dynamic';

export default async function AccountSecurityPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/security');

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { createdAt: true },
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="eyebrow">
          <ShieldCheck className="size-4" />
          حساب کاربری
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-ink">امنیت حساب</h1>
      </div>

      <section className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-5 text-sm">
        <p className="text-brand-muted">
          ایمیل حساب: <span className="font-semibold text-brand-ink" dir="ltr">{user.email}</span>
        </p>
        {dbUser && (
          <p className="text-brand-muted">
            تاریخ عضویت: <span className="font-semibold text-brand-ink">{formatFaDate(dbUser.createdAt)}</span>
          </p>
        )}
      </section>

      <PasswordForm />
    </div>
  );
}
