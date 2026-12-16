import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AddressManager, type AddressItem } from './AddressManager';

export const metadata: Metadata = { title: 'آدرس‌های من' };
export const dynamic = 'force-dynamic';

export default async function AccountAddressesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/addresses');

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    select: {
      id: true,
      title: true,
      receiverName: true,
      phone: true,
      province: true,
      city: true,
      addressLine: true,
      postalCode: true,
      buildingNo: true,
      unit: true,
      isDefault: true,
    },
  });

  return <AddressManager initialAddresses={addresses satisfies AddressItem[]} />;
}
