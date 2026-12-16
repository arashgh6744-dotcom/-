import { ProductCard } from '@/components/product/ProductCard';
import type { CardProduct } from '@/lib/product-view';

function Rail({ products }: { products: CardProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

/**
 * «عطرهای مشابه» (same fragrance family) and «از همین برند» rails.
 * Empty groups render nothing — no invented placeholders.
 */
export function RelatedProducts({
  familyProducts,
  brandProducts,
}: {
  familyProducts: CardProduct[];
  brandProducts: CardProduct[];
}) {
  const hasFamily = familyProducts.length > 0;
  const hasBrand = brandProducts.length > 0;
  if (!hasFamily && !hasBrand) return null;

  return (
    <div className="flex flex-col gap-10">
      {hasFamily && (
        <section aria-label="عطرهای مشابه">
          <div className="mb-5">
            <p className="eyebrow">پیشنهاد ما</p>
            <h2 className="section-title mt-1">عطرهای مشابه</h2>
          </div>
          <div className="rule-gold mb-6" />
          <Rail products={familyProducts} />
        </section>
      )}

      {hasBrand && (
        <section aria-label="عطرهای همین برند">
          <div className="mb-5">
            <p className="eyebrow">همان امضای عطرساز</p>
            <h2 className="section-title mt-1">از همین برند</h2>
          </div>
          <div className="rule-gold mb-6" />
          <Rail products={brandProducts} />
        </section>
      )}
    </div>
  );
}