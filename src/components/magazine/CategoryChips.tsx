import Link from 'next/link';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';

export type MagazineCategoryChip = { slug: string; nameFa: string; count: number };

export function CategoryChips({
  categories,
  activeSlug,
  totalCount,
}: {
  categories: MagazineCategoryChip[];
  activeSlug?: string;
  totalCount: number;
}) {
  return (
    <div className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
      <Link href="/magazine" className={cn('chip shrink-0', !activeSlug && 'chip-active')}>
        همه مقالات
        <span className="text-[10px] opacity-70 num">{toFaDigits(totalCount)}</span>
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={`/magazine?cat=${category.slug}`}
          className={cn('chip shrink-0', activeSlug === category.slug && 'chip-active')}
        >
          {category.nameFa}
          <span className="text-[10px] opacity-70 num">{toFaDigits(category.count)}</span>
        </Link>
      ))}
    </div>
  );
}
