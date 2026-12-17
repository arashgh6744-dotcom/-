/* eslint-disable no-console */
import type { PrismaClient } from '@prisma/client';

/**
 * One-off data migration: legacy volume/stock catalogue -> gram-based catalogue.
 *
 * The old store sold bottles (ProductVariant.volumeMl + ProductVariant.stock) and
 * stored the bought volume on every order line (OrderItem.volumeMl). The gram
 * model sells one fragrance at one price per gram with one shared stock balance,
 * so the legacy numbers are mapped as follows:
 *
 *   ProductVariant.grams        <- volumeMl            (1 ml of perfume ≈ 1 g)
 *   ProductVariant.sku          <- "<slug>-50" -> "<slug>-50g" so the four
 *                                  canonical weight rows absorb the legacy row
 *                                  instead of duplicating it
 *   Product.pricePerGram        <- round(price / volumeMl) of the largest legacy
 *                                  bottle, rounded to the nearest 1,000 IRT
 *   Product.stockGrams          <- SUM(stock × volumeMl) over the legacy bottles
 *   OrderItem.grams             <- volumeMl            (historical snapshot)
 *   OrderItem.pricePerGram      <- round(unitPrice / volumeMl)
 *   OrderItem.productId         <- its variant's productId
 *
 * Legacy columns (volumeMl, stock, InventoryTransaction.variantId) are never
 * dropped — they stay on the rows as a read-only archive.
 *
 * Repeatable and safe: the whole migration runs in one transaction under an
 * advisory lock, every statement is guarded by a "still unmigrated" predicate,
 * and a DataMigration row marks completion so a later boot skips it entirely.
 */
export const LEGACY_MIGRATION_KEY = 'legacy-volume-stock-to-grams-v1';

/** Arbitrary but stable lock id for this migration. */
const LOCK_ID = 918_273_645;

export type LegacyMigrationReport =
  | { skipped: true; appliedAt: Date }
  | {
      skipped: false;
      variantGrams: number;
      variantSkuReKeyed: number;
      productPrices: number;
      productStock: number;
      orderItemsGrams: number;
      orderItemsProductId: number;
    };

export async function migrateLegacyToGrams(prisma: PrismaClient): Promise<LegacyMigrationReport> {
  const done = await prisma.dataMigration.findUnique({ where: { key: LEGACY_MIGRATION_KEY } });
  if (done) {
    console.log(`  ↷ legacy volume→grams migration already applied at ${done.appliedAt.toISOString()}`);
    return { skipped: true, appliedAt: done.appliedAt };
  }

  console.log('  → migrating legacy volume/stock data to grams');

  const report = await prisma.$transaction(
    async (tx) => {
      // Serialise concurrent runs (two containers, or a boot retried by Compose).
      await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(${LOCK_ID})`);

      // Re-check under the lock: another process may have just finished.
      const raced = await tx.dataMigration.findUnique({ where: { key: LEGACY_MIGRATION_KEY } });
      if (raced) return null;

      // 1. Every legacy bottle gets its gram weight.
      const variantGrams = await tx.$executeRawUnsafe(`
        UPDATE "ProductVariant"
           SET grams = "volumeMl"
         WHERE grams = 0
           AND "volumeMl" IS NOT NULL
           AND "volumeMl" > 0`);

      // 2. Re-key legacy SKUs ("…-50") onto the canonical weight SKUs ("…-50g")
      //    so the seed's upsert updates the same row a cart or order still points
      //    at, and no product ends up with two rows for the same weight.
      const variantSkuReKeyed = await tx.$executeRawUnsafe(`
        UPDATE "ProductVariant" v
           SET sku = left(v.sku, length(v.sku) - length(v.grams::text)) || v.grams || 'g'
         WHERE v."volumeMl" IS NOT NULL
           AND v.grams IN (20, 30, 50, 100)
           AND v.sku !~ 'g$'
           AND right(v.sku, length(v.grams::text)) = v.grams::text
           AND NOT EXISTS (
             SELECT 1
               FROM "ProductVariant" o
              WHERE o.sku =
                left(v.sku, length(v.sku) - length(v.grams::text)) || v.grams || 'g')`);

      // 3. Price per gram from the largest legacy bottle (the least rounding error).
      const productPrices = await tx.$executeRawUnsafe(`
        UPDATE "Product" p
           SET "pricePerGram" = GREATEST(
                 1000,
                 (round((sub.price::numeric / sub."volumeMl") / 1000) * 1000)::int)
          FROM (
            SELECT DISTINCT ON ("productId") "productId", price, "volumeMl"
              FROM "ProductVariant"
             WHERE "volumeMl" IS NOT NULL AND "volumeMl" > 0
             ORDER BY "productId", "volumeMl" DESC
          ) sub
         WHERE p.id = sub."productId"
           AND p."pricePerGram" = 0`);

      // 4. One shared gram balance per product, from every legacy bottle.
      const productStock = await tx.$executeRawUnsafe(`
        UPDATE "Product" p
           SET "stockGrams" = sub.total
          FROM (
            SELECT "productId", SUM(stock * "volumeMl")::int AS total
              FROM "ProductVariant"
             WHERE "volumeMl" IS NOT NULL
             GROUP BY "productId"
          ) sub
         WHERE p.id = sub."productId"
           AND p."stockGrams" = 0`);

      // 5. Historical order lines keep the exact volume and per-gram price paid.
      const orderItemsGrams = await tx.$executeRawUnsafe(`
        UPDATE "OrderItem"
           SET grams = "volumeMl",
               "pricePerGram" = GREATEST(1000, round("unitPrice"::numeric / "volumeMl")::int)
         WHERE "volumeMl" IS NOT NULL
           AND "volumeMl" > 0
           AND grams = 0`);

      const orderItemsProductId = await tx.$executeRawUnsafe(`
        UPDATE "OrderItem" oi
           SET "productId" = v."productId"
          FROM "ProductVariant" v
         WHERE oi."variantId" = v.id
           AND oi."productId" IS NULL`);

      const summary = {
        variantGrams,
        variantSkuReKeyed,
        productPrices,
        productStock,
        orderItemsGrams,
        orderItemsProductId,
      };

      await tx.dataMigration.create({
        data: { key: LEGACY_MIGRATION_KEY, details: JSON.stringify(summary) },
      });

      return summary;
    },
    { timeout: 120_000 },
  );

  if (!report) {
    const raced = await prisma.dataMigration.findUnique({ where: { key: LEGACY_MIGRATION_KEY } });
    console.log('  ↷ legacy migration finished by another process first');
    return { skipped: true, appliedAt: raced?.appliedAt ?? new Date() };
  }

  console.log('  ✓ legacy migration complete', report);
  return { skipped: false, ...report };
}
