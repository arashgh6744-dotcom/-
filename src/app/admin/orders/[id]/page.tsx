import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, CreditCard, Gift, MapPin, Phone, User } from 'lucide-react';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import { BottleArt } from '@/components/product/BottleArt';
import { EmptyState, PanelCard, TableWrap, Td, Th } from '@/components/admin/ui';
import { OrderActions } from '@/components/admin/OrderActions';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: 'desc' } },
      user: { select: { name: true, email: true, phone: true } },
    },
  });
  if (!order) notFound();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link href="/admin/orders" className="btn btn-ghost !p-2" title="بازگشت به سفارش‌ها">
            <ChevronRight size={18} />
          </Link>
          <div>
            <h1 dir="ltr" className="text-right text-xl font-bold text-brand-ink">
              {order.orderNumber}
            </h1>
            <p className="text-[11px] text-brand-muted">
              ثبت‌شده در {formatFaDate(order.createdAt)}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${ORDER_STATUS_TONE[order.status]}`}
        >
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <PanelCard title="اقلام سفارش" className="lg:col-span-2" bodyClassName="!p-0">
          {order.items.length === 0 ? (
            <EmptyState title="این سفارش قلمی ندارد" />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>محصول</Th>
                  <Th>حجم</Th>
                  <Th>قیمت واحد</Th>
                  <Th>تعداد</Th>
                  <Th>جمع</Th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => {
                  const image = item.imageUrl;
                  return (
                    <tr key={item.id}>
                      <Td>
                        <span className="flex items-center gap-3">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={image}
                              alt={item.productNameFa}
                              className="size-10 shrink-0 rounded-lg border border-brand-line object-cover"
                            />
                          ) : (
                            <BottleArt seed={item.productSlug} compact bare className="size-10 shrink-0 rounded-lg" />
                          )}
                          <span>
                            <Link
                              href={`/admin/products?q=${encodeURIComponent(item.productNameFa)}`}
                              className="text-[13px] font-semibold hover:text-brand-deep"
                            >
                              {item.productNameFa}
                            </Link>
                            <span className="block text-[10px] text-brand-muted">{item.brandNameFa}</span>
                          </span>
                        </span>
                      </Td>
                      <Td className="text-xs">{toFaDigits(item.grams)} گرم</Td>
                      <Td className="whitespace-nowrap text-xs">{formatToman(item.unitPrice)}</Td>
                      <Td className="text-xs">{toFaDigits(item.quantity)}</Td>
                      <Td className="whitespace-nowrap text-xs font-bold">{formatToman(item.lineTotal)}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
          )}

          <div className="space-y-1.5 border-t border-brand-line p-4 text-sm md:p-5">
            <div className="flex justify-between text-xs text-brand-muted">
              <span>جمع اقلام</span>
              <span>{formatToman(order.subtotal)} تومان</span>
            </div>
            {order.discountTotal > 0 && (
              <div className="flex justify-between text-xs text-brand-red">
                <span>تخفیف {order.discountCode ? `(${order.discountCode})` : ''}</span>
                <span>−{formatToman(order.discountTotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-brand-muted">
              <span>هزینه ارسال ({order.shippingMethodName})</span>
              <span>{order.shippingCost === 0 ? 'رایگان' : formatToman(order.shippingCost)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-brand-line pt-2 font-bold">
              <span>مبلغ کل</span>
              <span className="text-brand-deep">{formatToman(order.total)} تومان</span>
            </div>
          </div>
        </PanelCard>

        <div className="space-y-4">
          <PanelCard title="مشتری و آدرس">
            <div className="space-y-3 text-[13px]">
              <div className="flex items-center gap-2">
                <User size={15} className="text-brand-muted" />
                <span className="font-semibold">{order.receiverName}</span>
                {order.user && (
                  <span className="text-[11px] text-brand-muted">
                    ({order.user.name} — {order.user.email})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2" dir="ltr">
                <Phone size={15} className="text-brand-muted" />
                <span className="text-xs">{order.receiverPhone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 text-brand-muted" />
                <p className="text-xs leading-relaxed">
                  {order.province}، {order.city}، {order.addressLine}
                  {order.buildingNo ? `، پلاک ${toFaDigits(order.buildingNo)}` : ''}
                  {order.unit ? `، واحد ${toFaDigits(order.unit)}` : ''}
                  <span dir="ltr" className="block text-[11px] text-brand-muted">
                    {order.postalCode}
                  </span>
                </p>
              </div>
              {order.labelName && (
                <p className="flex flex-wrap items-center gap-2 rounded-xl bg-brand-cream px-3 py-2 text-[11.5px] font-semibold text-brand-ink ring-1 ring-brand-goldsoft">
                  <Gift size={14} className="text-brand-gold" />
                  نام روی لیبل عطر: {order.labelName}
                  {order.isGift && <span className="font-normal text-brand-muted">(سفارش هدیه)</span>}
                </p>
              )}
              {order.deliveryNote && (
                <p className="rounded-xl bg-brand-canvas px-3 py-2 text-[11px] text-brand-muted">
                  یادداشت مشتری: {order.deliveryNote}
                </p>
              )}
            </div>
          </PanelCard>

          <PanelCard title="پرداخت‌ها">
            {order.payments.length === 0 ? (
              <p className="text-xs text-brand-muted">
                هنوز تراکنشی ثبت نشده است. وضعیت پرداخت:{' '}
                <span className="font-semibold text-brand-ink">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</span>
              </p>
            ) : (
              <ul className="space-y-2">
                {order.payments.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-2 text-xs">
                    <span>
                      <span dir="ltr" className="font-semibold">
                        {p.gateway}
                      </span>
                      {p.refId && (
                        <span dir="ltr" className="block text-[10px] text-brand-muted">
                          ref: {p.refId}
                        </span>
                      )}
                      <span className="block text-[10px] text-brand-muted">{formatFaDate(p.createdAt)}</span>
                    </span>
                    <span className="text-left">
                      <span className="font-bold">{formatToman(p.amount)}</span>
                      <span
                        className={`mt-0.5 block text-[10px] ${
                          p.status === 'PAID' ? 'text-emerald-600' : 'text-brand-muted'
                        }`}
                      >
                        {PAYMENT_STATUS_LABEL[p.status]}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </PanelCard>

          <PanelCard
            title="اقدامات"
            actions={<CreditCard size={15} className="text-brand-muted" />}
          >
            <OrderActions
              orderId={order.id}
              status={order.status}
              paymentStatus={order.paymentStatus}
              trackingCode={order.trackingCode ?? ''}
              adminNote={order.adminNote ?? ''}
            />
          </PanelCard>
        </div>
      </div>
    </div>
  );
}