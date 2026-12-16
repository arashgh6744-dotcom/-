import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SettingsForm, ShippingMethodsManager } from '@/components/admin/SettingsContent';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const settings = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } });
  const shippingMethods = await prisma.shippingMethod.findMany({ orderBy: { sortOrder: 'asc' } });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-brand-ink md:text-2xl">تنظیمات فروشگاه</h1>
      <SettingsForm
        initial={{
          storeName: settings?.storeName ?? 'AROMIST',
          tagline: settings?.tagline ?? '',
          taglineFa: settings?.taglineFa ?? '',
          logoText: settings?.logoText ?? '',
          phone: settings?.phone ?? '',
          email: settings?.email ?? '',
          address: settings?.address ?? '',
          workingHours: settings?.workingHours ?? '',
          instagram: settings?.instagram ?? '',
          telegram: settings?.telegram ?? '',
          whatsapp: settings?.whatsapp ?? '',
          aboutText: settings?.aboutText ?? '',
          shippingNote: settings?.shippingNote ?? '',
          returnPolicyFa: settings?.returnPolicyFa ?? '',
          freeShippingThreshold: String(settings?.freeShippingThreshold ?? 0),
        }}
      />
      <ShippingMethodsManager
        methods={shippingMethods.map((m) => ({
          id: m.id,
          name: m.name,
          cost: m.cost,
          estimatedDays: m.estimatedDays,
          description: m.description,
          isActive: m.isActive,
          sortOrder: m.sortOrder,
        }))}
      />
    </div>
  );
}