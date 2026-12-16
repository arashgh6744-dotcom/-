import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { REVIEW_STATUS_LABEL } from '@/lib/labels';
import { toFaDigits } from '@/lib/persian';
import { EmptyState, Pagination } from '@/components/admin/ui';
import { ReviewCard } from '@/components/admin/ReviewCard';

export const dynamic = 'force-dynamic';

const PER_PAGE = 10;

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const sp = await searchParams;
  const status = typeof sp.status === 'string' ? sp.status : '';
  const page = Math.max(1, Number(typeof sp.page === 'string' ? sp.page : '') || 1);

  const where: Prisma.ReviewWhereInput =
    status === 'PENDING' || status === 'APPROVED' || status === 'REJECTED'
      ? { status }
      : {};

  const [reviews, total, pendingCount] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        product: { select: { nameFa: true } },
        user: { select: { name: true } },
      },
    }),
    prisma.review.count({ where }),
    prisma.review.count({ where: { status: 'PENDING' } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const makeHref = (p: number) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (p > 1) params.set('page', String(p));
    return `/admin/reviews${params.size ? `?${params.toString()}` : ''}`;
  };
  const chipHref = (s: string) =>
    `/admin/reviews${s ? `?status=${s}` : ''}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">نظرات مشتریان</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={chipHref('')} className={`chip ${status === '' ? 'chip-active' : ''}`}>
            همه ({toFaDigits(total)})
          </Link>
          <Link href={chipHref('PENDING')} className={`chip ${status === 'PENDING' ? 'chip-active' : ''}`}>
            {REVIEW_STATUS_LABEL.PENDING} ({toFaDigits(pendingCount)})
          </Link>
          <Link href={chipHref('APPROVED')} className={`chip ${status === 'APPROVED' ? 'chip-active' : ''}`}>
            {REVIEW_STATUS_LABEL.APPROVED}
          </Link>
          <Link href={chipHref('REJECTED')} className={`chip ${status === 'REJECTED' ? 'chip-active' : ''}`}>
            {REVIEW_STATUS_LABEL.REJECTED}
          </Link>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="card">
          <EmptyState
            title="نظری در این نمایش نیست"
            description="با ثبت خرید و ثبت نظر مشتریان، موارد جدید اینجا ظاهر می‌شوند."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={{
                id: r.id,
                rating: r.rating,
                title: r.title,
                body: r.body,
                pros: r.pros,
                cons: r.cons,
                status: r.status,
                adminReply: r.adminReply,
                isVerifiedPurchase: r.isVerifiedPurchase,
                createdAt: r.createdAt.toISOString(),
                productName: r.product.nameFa,
                userName: r.user.name,
              }}
            />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} makeHref={makeHref} />
    </div>
  );
}