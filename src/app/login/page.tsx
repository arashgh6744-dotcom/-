import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthShell } from './AuthShell';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'ورود به حساب کاربری' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect('/account');

  const { next } = await searchParams;
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : undefined;

  return (
    <AuthShell eyebrow="حساب کاربری آرومیست">
      <LoginForm next={safeNext} />
    </AuthShell>
  );
}
