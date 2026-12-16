import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import { BottleArt } from '@/components/product/BottleArt';
import { EmptyState, PanelCard, TableWrap, Td, Th } from '@/components/admin/ui';
import { StockCell } from '@/components/admin/StockCell';

export const dynamic = 'force-dynamic';

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const sp = await searchParams;
  const filter = typeof sp.filter === 'string' ? sp.filter : 'all';

  const where: Prisma.ProductVariantWhereInput =
    filter === 'low' ? { stock: { gte: 1, lte: 3 } } : filter === 'out' ? { stock: { lte: 0 } } : {};

  const [variants, transactions, lowCount, outCount] = await Promise.all([
    prisma.productVariant.findMany({
      where,
      orderBy: [{ product: { nameFa: 'asc' } }, { volumeMl: 'asc' }],
      take: 100,
      include: {
        product: { select: { id: true, nameFa: true, slug: true, images: true, brand: { select: { nameFa: true } } } },
      },
    }),
    prisma.inventoryTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 12,
      include: {
        variant: {
          select: {
            volumeMl: true,
            sku: true,
            product: { select: { nameFa: true, slug: true } },
          },
        },
      },
    }),
    prisma.productVariant.count({ where: { stock: { gte: 1, lte: 3 } } }),
    prisma.productVariant.count({ where: { stock: { lte: 0 } } }),
  ]);

  const chipHref = (f: string) => `/admin/inventory${f === 'all' ? '' : `?filter=${f}`}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">موجودی انبار</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={chipHref('all')} className={`chip ${filter === 'all' ? 'chip-active' : ''}`}>
            همه
          </Link>
          <Link href={chipHref('low')} className={`chip ${filter === 'low' ? 'chip-active' : ''}`}>
            کم‌موجود ({toFaDigits(lowCount)})
          </Link>
          <Link href={chipHref('out')} className={`chip ${filter === 'out' ? 'chip-active' : ''}`}>
            ناموجود ({toFaDigits(outCount)})
          </Link>
        </div>
      </div>

      <div className="card overflow-hidden">
        {variants.length === 0 ? (
          <EmptyState
            title="تنوعی در این نمایش یافت نشد"
            description="فیلتر دیگری را امتحان کنید یا محصول جدیدی بسازید."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>محصول</Th>
                <Th>حجم</Th>
                <Th>SKU</Th>
                <Th>قیمت</Th>
                <Th>موجودی فعلی</Th>
                <Th>ثبت تغییر موجودی</Th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => {
                const image = v.product.images[0];
                const tone =
                  v.stock <= 0
                    ? 'bg-rose-50 text-brand-red border-rose-200'
                    : v.stock <= 3
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                return (
                  <tr key={v.id} className="hover:bg-brand-canvas/60">
                    <Td>
                      <span className="flex items-center gap-3">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={v.product.nameFa}
                            className="size-10 shrink-0 rounded-lg border border-brand-line object-cover"
                          />
                        ) : (
                          <BottleArt seed={v.product.slug} compact bare className="size-10 shrink-0 rounded-lg" />
                        )}
                        <span>
                          <span className="line-clamp-1 text-[13px] font-semibold">{v.product.nameFa}</span>
                          <span className="block text-[10px] text-brand-muted">{v.product.brand.nameFa}</span>
                        </span>
                      </span>
                    </Td>
                    <Td className="text-xs">{toFaDigits(v.volumeMl)} میلی‌لیتر</Td>
                    <Td dir="ltr" className="text-[11px] text-brand-muted">{v.sku}</Td>
                    <Td className="whitespace-nowrap text-xs">{formatToman(v.price)}</Td>
                    <Td>
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${tone}`}>
                        {toFaDigits(v.stock)}
                      </span>
                    </Td>
                    <Td>
                      <StockCell variantId={v.id} stock={v.stock} />
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </div>

      <PanelCard title="آخرین تراکنش‌های انبار">
        {transactions.length === 0 ? (
          <EmptyState title="تراکنشی ثبت نشده است" description="با تغییر موجودی یک تنوع، تاریخچه اینجا نمایش داده می‌شود." />
        ) : (
          <ul className="divide-y divide-brand-line">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="text-[13px] font-semibold">
                    {t.variant.product.nameFa}{' '}
                    <span className="text-[11px] font-normal text-brand-muted">
                      — {toFaDigits(t.variant.volumeMl)} میلی‌لیتر
                    </span>
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    {t.reason}
                    {t.note ? ` — ${t.note}` : ''}
                  </p>
                </div>
                <div className="text-left">
                  <span
                    className={`text-[13px] font-bold ${
                      t.change > 0 ? 'text-emerald-600' : 'text-brand-red'
                    }`}
                  >
                    {t.change > 0 ? '+' : '−'}
                    {toFaDigits(Math.abs(t.change))}
                  </span>
                  <p className="text-[10px] text-brand-muted">{formatFaDate(t.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </div>
  );
}