import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthShell } from '../login/AuthShell';
import { RegisterForm } from './RegisterForm';

export const metadata: Metadata = { title: 'ثبت‌نام' };
export const dynamic = 'force-dynamic';

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect('/account');

  const { next } = await searchParams;
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : undefined;

  return (
    <AuthShell eyebrow="عضویت در آرومیست">
      <RegisterForm next={safeNext} />
    </AuthShell>
  );
}
