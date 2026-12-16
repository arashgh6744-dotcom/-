import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GENDER_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits } from '@/lib/persian';
import { BottleArt } from '@/components/product/BottleArt';
import { EmptyState, PageHeader, Pagination, TableWrap, Td, Th } from '@/components/admin/ui';
import { ProductFilters, ProductRowActions } from '@/components/admin/ProductListClient';

export const dynamic = 'force-dynamic';

const PER_PAGE = 15;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const sp = await searchParams;
  const read = (key: string) => (typeof sp[key] === 'string' ? (sp[key] as string) : '');
  const q = read('q').trim();
  const brand = read('brand');
  const gender = read('gender');
  const status = read('status');
  const page = Math.max(1, Number(read('page')) || 1);

  const where: Prisma.ProductWhereInput = {
    ...(q
      ? {
          OR: [
            { nameFa: { contains: q } },
            { nameEn: { contains: q, mode: 'insensitive' as const } },
            { slug: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
    ...(brand ? { brandId: brand } : {}),
    ...(gender ? { gender: gender as Prisma.EnumGenderFilter['equals'] } : {}),
    ...(status === 'active' ? { isActive: true } : {}),
    ...(status === 'inactive' ? { isActive: false } : {}),
  };

  const [products, total, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { brand: { select: { nameFa: true } }, variants: true },
    }),
    prisma.product.count({ where }),
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameFa: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const makeHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (brand) params.set('brand', brand);
    if (gender) params.set('gender', gender);
    if (status) params.set('status', status);
    if (p > 1) params.set('page', String(p));
    return `/admin/products${params.size ? `?${params.toString()}` : ''}`;
  };

  return (
    <div>
      <PageHeader
        title="محصولات"
        description={`${toFaDigits(total)} محصول در فروشگاه`}
        actions={
          <Link href="/admin/products/new" className="btn btn-primary !py-2.5 text-xs">
            <Plus size={16} />
            محصول جدید
          </Link>
        }
      />

      <ProductFilters
        brands={brands.map((b) => ({ value: b.id, label: b.nameFa }))}
        current={{ q, brand, gender, status }}
      />

      <div className="card overflow-hidden">
        {products.length === 0 ? (
          <EmptyState
            title="محصولی یافت نشد"
            description="فیلترها را تغییر دهید یا محصول جدیدی بسازید."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>محصول</Th>
                <Th>برند</Th>
                <Th>گروه</Th>
                <Th>قیمت از</Th>
                <Th>موجودی</Th>
                <Th>وضعیت</Th>
                <Th className="text-left">عملیات</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const image = p.images[0];
                const stock = p.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
                const minPrice = p.variants.length
                  ? Math.min(...p.variants.map((v) => v.price))
                  : null;
                return (
                  <tr key={p.id} className="hover:bg-brand-canvas/60">
                    <Td>
                      <span className="flex items-center gap-3">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={p.nameFa}
                            className="size-11 shrink-0 rounded-lg border border-brand-line object-cover"
                          />
                        ) : (
                          <BottleArt seed={p.slug} compact bare className="size-11 shrink-0 rounded-lg" />
                        )}
                        <span>
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="line-clamp-1 text-[13px] font-semibold hover:text-brand-deep"
                          >
                            {p.nameFa}
                          </Link>
                          <span dir="ltr" className="block text-[10px] text-brand-muted">
                            {p.nameEn}
                          </span>
                        </span>
                      </span>
                    </Td>
                    <Td className="text-brand-muted">{p.brand.nameFa}</Td>
                    <Td className="text-xs">{GENDER_LABEL[p.gender]}</Td>
                    <Td className="whitespace-nowrap text-xs">
                      {minPrice === null ? '—' : formatToman(minPrice)}
                    </Td>
                    <Td>
                      <span
                        className={
                          stock === 0
                            ? 'font-bold text-brand-red'
                            : stock <= 3
                              ? 'font-bold text-amber-600'
                              : 'font-semibold text-brand-green'
                        }
                      >
                        {toFaDigits(stock)}
                      </span>
                    </Td>
                    <Td>
                      {p.isActive ? (
                        <span className="chip chip-active !border-emerald-200 !bg-emerald-50 !text-emerald-700">
                          فعال
                        </span>
                      ) : (
                        <span className="chip !bg-neutral-100 !text-neutral-500">غیرفعال</span>
                      )}
                    </Td>
                    <Td className="text-left">
                      <ProductRowActions id={p.id} isActive={p.isActive} name={p.nameFa} />
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} makeHref={makeHref} />
    </div>
  );
}