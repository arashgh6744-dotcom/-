import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { UserRound } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { ProfileForm } from './ProfileForm';

export const metadata: Metadata = { title: 'اطلاعات حساب' };
export const dynamic = 'force-dynamic';

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/profile');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="eyebrow">
          <UserRound className="size-4" />
          حساب کاربری
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-ink">اطلاعات حساب</h1>
      </div>

      <ProfileForm initial={{ name: user.name, email: user.email, phone: user.phone }} />
    </div>
  );
}
