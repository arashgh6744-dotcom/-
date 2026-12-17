import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { reservedGrams } from '@/lib/inventory';
import { faNumber, formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import { BottleArt } from '@/components/product/BottleArt';
import { EmptyState, PanelCard, TableWrap, Td, Th } from '@/components/admin/ui';
import { InventoryStockEditor } from '@/components/admin/InventoryStockEditor';

export const dynamic = 'force-dynamic';

/** Below this many grams a fragrance counts as «کم‌موجود». */
const LOW_STOCK_GRAMS = 200;

/** Ledger reason codes → Persian labels; unknown codes fall back to the raw value. */
const REASON_LABELS: Record<string, string> = {
  sale: 'فروش',
  manual_adjustment: 'اصلاح دستی',
  approved_return: 'مرجوعی تأییدشده',
  reservation_release: 'آزادسازی رزرو',
};

const RESERVATION_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'فعال',
  CONSUMED: 'مصرف‌شده',
  RELEASED: 'آزادشده',
  EXPIRED: 'منقضی',
};

/** Persian clock time (Tehran), e.g. «۱۴:۰۵» — reservations expire within minutes. */
function formatFaTime(date: Date): string {
  return toFaDigits(
    new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Tehran',
    }).format(date),
  );
}

function stockBadge(grams: number) {
  if (grams <= 0) {
    return {
      label: 'ناموجود',
      tone: 'border-rose-200 bg-rose-50 text-brand-red',
    };
  }
  if (grams <= LOW_STOCK_GRAMS) {
    return {
      label: 'کم‌موجود',
      tone: 'border-amber-200 bg-amber-50 text-amber-700',
    };
  }
  return {
    label: 'موجود',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  };
}

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const sp = await searchParams;
  const filter = typeof sp.filter === 'string' ? sp.filter : 'all';

  const where: Prisma.ProductWhereInput =
    filter === 'low'
      ? { stockGrams: { gte: 1, lte: LOW_STOCK_GRAMS } }
      : filter === 'out'
        ? { stockGrams: { lte: 0 } }
        : {};

  const [products, transactions, reservations, lowCount, outCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { nameFa: 'asc' },
      take: 100,
      include: { brand: { select: { nameFa: true } } },
    }),
    prisma.inventoryTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 12,
      include: { product: { select: { nameFa: true, slug: true } } },
    }),
    prisma.reservation.findMany({
      where: { status: 'ACTIVE', expiresAt: { gt: new Date() } },
      orderBy: { expiresAt: 'desc' },
      take: 10,
      include: { items: true },
    }),
    prisma.product.count({ where: { stockGrams: { gte: 1, lte: LOW_STOCK_GRAMS } } }),
    prisma.product.count({ where: { stockGrams: { lte: 0 } } }),
  ]);

  // Grams currently held by live reservations, and names for reservation items.
  const [reserved, reservationProducts] = await Promise.all([
    reservedGrams(prisma, products.map((p) => p.id)),
    prisma.product.findMany({
      where: {
        id: { in: [...new Set(reservations.flatMap((r) => r.items.map((i) => i.productId)))] },
      },
      select: { id: true, nameFa: true },
    }),
  ]);
  const reservationProductNames = new Map(reservationProducts.map((p) => [p.id, p.nameFa]));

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
        {products.length === 0 ? (
          <EmptyState
            title="محصولی در این نمایش یافت نشد"
            description="فیلتر دیگری را امتحان کنید یا محصول جدیدی بسازید."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>محصول</Th>
                <Th>قیمت هر گرم</Th>
                <Th>موجودی (گرم)</Th>
                <Th>رزرو شده</Th>
                <Th>قابل فروش</Th>
                <Th>وضعیت</Th>
                <Th>اصلاح موجودی</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const image = p.images[0];
                const reservedGramsOfProduct = reserved.get(p.id) ?? 0;
                const sellable = Math.max(0, p.stockGrams - reservedGramsOfProduct);
                const badge = stockBadge(p.stockGrams);
                return (
                  <tr key={p.id} className="hover:bg-brand-canvas/60">
                    <Td>
                      <span className="flex items-center gap-3">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={p.nameFa}
                            className="size-10 shrink-0 rounded-lg border border-brand-line object-cover"
                          />
                        ) : (
                          <BottleArt seed={p.slug} compact bare className="size-10 shrink-0 rounded-lg" />
                        )}
                        <span>
                          <span className="line-clamp-1 text-[13px] font-semibold">{p.nameFa}</span>
                          <span className="block text-[10px] text-brand-muted">{p.brand.nameFa}</span>
                        </span>
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap text-xs">{formatToman(p.pricePerGram)}</Td>
                    <Td className="whitespace-nowrap text-xs font-semibold">
                      {faNumber(p.stockGrams)}
                    </Td>
                    <Td className="whitespace-nowrap text-xs text-amber-700">
                      {reservedGramsOfProduct > 0 ? faNumber(reservedGramsOfProduct) : '—'}
                    </Td>
                    <Td className="whitespace-nowrap text-xs">{faNumber(sellable)}</Td>
                    <Td>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${badge.tone}`}
                      >
                        {badge.label}
                      </span>
                    </Td>
                    <Td>
                      <InventoryStockEditor productId={p.id} currentGrams={p.stockGrams} />
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </div>

      <PanelCard title="رزروهای فعال انبار">
        {reservations.length === 0 ? (
          <EmptyState
            title="رزرو فعالی وجود ندارد"
            description="ورود مشتری به صفحه پرداخت، موجودی را به مدت ۱۵ دقیقه رزرو می‌کند."
          />
        ) : (
          <ul className="divide-y divide-brand-line">
            {reservations.flatMap((r) =>
              r.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div>
                    <p className="text-[13px] font-semibold">
                      {reservationProductNames.get(item.productId) ?? 'محصول حذف‌شده'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-muted">
                      {faNumber(item.grams)} گرم رزرو — انقضا: {formatFaDate(r.expiresAt)}، ساعت{' '}
                      {formatFaTime(r.expiresAt)}
                    </p>
                  </div>
                  <span className="chip !border-amber-200 !bg-amber-50 !text-amber-700">
                    {RESERVATION_STATUS_LABELS[r.status] ?? r.status}
                  </span>
                </li>
              )),
            )}
          </ul>
        )}
      </PanelCard>

      <PanelCard title="آخرین تراکنش‌های انبار" bodyClassName="p-0">
        {transactions.length === 0 ? (
          <EmptyState
            title="تراکنشی ثبت نشده است"
            description="با اصلاح موجودی یک محصول یا ثبت فروش، تاریخچه اینجا نمایش داده می‌شود."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>محصول</Th>
                <Th>تغییر (گرم)</Th>
                <Th>مانده پس از تغییر</Th>
                <Th>دلیل</Th>
                <Th>یادداشت</Th>
                <Th>تاریخ</Th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-brand-canvas/60">
                  <Td className="whitespace-nowrap text-[13px] font-semibold">
                    {t.product?.nameFa ?? 'محصول حذف‌شده'}
                  </Td>
                  <Td
                    className={`whitespace-nowrap text-[13px] font-bold ${
                      t.change > 0 ? 'text-emerald-600' : 'text-brand-red'
                    }`}
                  >
                    {t.change > 0 ? '+' : '−'}
                    {faNumber(Math.abs(t.change))}
                  </Td>
                  <Td className="whitespace-nowrap text-xs">{faNumber(t.balanceAfter)}</Td>
                  <Td className="text-xs text-brand-muted">
                    {REASON_LABELS[t.reason] ?? t.reason}
                  </Td>
                  <Td className="max-w-48 truncate text-xs text-brand-muted">
                    {t.note ?? '—'}
                  </Td>
                  <Td className="whitespace-nowrap text-[11px] text-brand-muted">
                    {formatFaDate(t.createdAt)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </PanelCard>
    </div>
  );
}
