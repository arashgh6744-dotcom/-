import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizeFa } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim();
  if (q.length < 1) return NextResponse.json({ products: [], brands: [], notes: [] });

  const needle = normalizeFa(q);

  // Persian/Arabic tolerant matching: compare normalised columns server-side.
  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      slug: string;
      nameFa: string;
      nameEn: string;
      image: string | null;
      brandFa: string;
      brandSlug: string;
      price: number;
      sku: string | null;
    }>
  >`
    SELECT p.id,
           p.slug,
           p."nameFa",
           p."nameEn",
           p.images[1] AS image,
           b."nameFa" AS "brandFa",
           b.slug AS "brandSlug",
           v.price,
           v.sku
    FROM "Product" p
    JOIN "Brand" b ON b.id = p."brandId"
    LEFT JOIN LATERAL (
      SELECT price, sku FROM "ProductVariant" pv
      WHERE pv."productId" = p.id AND pv."isActive" = true
      ORDER BY pv.price ASC LIMIT 1
    ) v ON true
    LEFT JOIN "FragranceFamily" f ON f.id = p."familyId"
    WHERE p."isActive" = true
      AND (
        translate(lower(p."nameFa"), 'يك', 'یک') LIKE ${'%' + needle + '%'}
        OR lower(p."nameEn") LIKE ${'%' + needle + '%'}
        OR lower(b."nameFa") LIKE ${'%' + needle + '%'}
        OR lower(b."nameEn") LIKE ${'%' + needle + '%'}
        OR lower(COALESCE(v.sku, '')) LIKE ${'%' + needle + '%'}
        OR lower(COALESCE(f."nameFa", '')) LIKE ${'%' + needle + '%'}
        OR EXISTS (
          SELECT 1 FROM "ProductNote" pn
          JOIN "FragranceNote" fn ON fn.id = pn."noteId"
          WHERE pn."productId" = p.id
            AND (lower(fn."nameFa") LIKE ${'%' + needle + '%'} OR lower(fn."nameEn") LIKE ${'%' + needle + '%'})
        )
      )
    ORDER BY p."soldCount" DESC
    LIMIT 7
  `;

  const brands = await prisma.brand.findMany({
    where: {
      isActive: true,
      OR: [{ nameFa: { contains: q } }, { nameEn: { contains: q, mode: 'insensitive' } }],
    },
    select: { slug: true, nameFa: true, nameEn: true },
    take: 3,
  });

  return NextResponse.json({
    products: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      nameFa: r.nameFa,
      nameEn: r.nameEn,
      image: r.image,
      brandFa: r.brandFa,
      price: r.price,
    })),
    brands,
  });
}
