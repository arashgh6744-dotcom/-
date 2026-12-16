import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { readCart, summariseCart } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { CheckoutFlow } from '@/components/checkout/CheckoutFlow';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'تکمیل خرید',
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [cart, user, settings, methods] = await Promise.all([
    readCart(),
    getCurrentUser(),
    getSettings(),
    prisma.shippingMethod.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, cost: true, estimatedDays: true, description: true },
    }),
  ]);

  const summary = summariseCart(cart);
  if (summary.lines.length === 0) redirect('/cart');

  const defaultAddress = user
    ? await prisma.address.findFirst({
        where: { userId: user.id },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        select: {
          province: true,
          city: true,
          addressLine: true,
          postalCode: true,
          buildingNo: true,
          unit: true,
          receiverName: true,
          phone: true,
        },
      })
    : null;

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'سبد خرید', href: '/cart' }, { label: 'تکمیل خرید' }]} />
      <h1 className="mb-5 text-xl font-bold md:text-2xl">تکمیل خرید</h1>

      <CheckoutFlow
        methods={methods}
        subtotal={summary.subtotal}
        savings={summary.savings}
        count={summary.count}
        freeShippingThreshold={settings.freeShippingThreshold}
        user={user ? { name: user.name, phone: user.phone, email: user.email } : null}
        defaultAddress={defaultAddress}
      />
    </div>
  );
}
