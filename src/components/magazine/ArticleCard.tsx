import Link from 'next/link';
import { ArrowUpLeft, Clock, Sparkles } from 'lucide-react';
import { formatFaDate, toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';

export type ArticleCardData = {
  slug: string;
  titleFa: string;
  excerpt: string;
  coverImage?: string | null;
  author?: string;
  readingTime: number;
  publishedAt: Date | string;
  category?: { slug: string; nameFa: string } | null;
};

const TONES = [
  'from-[#FFF4E4] via-[#FBE3C8] to-[#F3D3AC]',
  'from-[#FDEEF4] via-[#F8DDE7] to-[#EFC8D7]',
  'from-[#F2EFE7] via-[#E7E1D4] to-[#D8D0BE]',
  'from-[#EEF3F0] via-[#DDE9E3] to-[#CBDDD4]',
  'from-[#F6EFF6] via-[#EDE2F0] to-[#DFCEE6]',
  'from-[#FBF1E8] via-[#F4E0CE] to-[#E9CBB0]',
];

function hashOf(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  return hash;
}

export function articleTone(slug: string): string {
  return TONES[hashOf(slug) % TONES.length];
}

function ArticleCover({
  article,
  iconSize = 'size-8',
  className,
}: {
  article: ArticleCardData;
  iconSize?: string;
  className?: string;
}) {
  if (article.coverImage) {
    return (
      <img
        src={article.coverImage}
        alt={article.titleFa}
        loading="lazy"
        className={cn('h-full w-full object-cover', className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br',
        articleTone(article.slug),
        className,
      )}
      aria-hidden="true"
    >
      <span className="absolute -end-6 -top-8 size-24 rounded-full bg-white/40 blur-xl" />
      <span className="absolute -bottom-10 -start-6 size-28 rounded-full bg-white/30 blur-xl" />
      <Sparkles className={cn('relative text-[#a9855a]', iconSize)} />
      <span className="absolute bottom-2.5 start-3 text-[9px] tracking-[0.34em] text-[#8a7a5f]/70">
        AROMIST
      </span>
    </div>
  );
}

function Meta({ article, className }: { article: ArticleCardData; className?: string }) {
  return (
    <span className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-brand-muted num', className)}>
      <span>{formatFaDate(article.publishedAt)}</span>
      <span className="size-1 rounded-full bg-brand-line" />
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3" />
        {toFaDigits(article.readingTime)} دقیقه مطالعه
      </span>
    </span>
  );
}

export function ArticleCard({
  article,
  featured = false,
  className,
}: {
  article: ArticleCardData;
  featured?: boolean;
  className?: string;
}) {
  if (featured) {
    return (
      <article
        className={cn(
          'group grid overflow-hidden rounded-[24px] border border-brand-line bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#F1E3CB] hover:shadow-lift md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]',
          className,
        )}
      >
        <Link href={`/magazine/${article.slug}`} className="relative block min-h-[180px] md:min-h-[260px]">
          <ArticleCover article={article} iconSize="size-10" />
        </Link>
        <div className="flex flex-col justify-center gap-3 p-5 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#FBF3E6] px-2.5 py-1 text-[10.5px] font-bold text-brand-deep">
              تازه‌ترین مقاله
            </span>
            {article.category && (
              <Link
                href={`/magazine?cat=${article.category.slug}`}
                className="text-[11px] font-semibold text-brand-muted transition hover:text-brand-deep"
              >
                {article.category.nameFa}
              </Link>
            )}
          </div>
          <h2 className="text-[18px] font-bold leading-8 text-brand-ink md:text-[24px] md:leading-[2.4rem]">
            <Link href={`/magazine/${article.slug}`} className="transition hover:text-brand-deep">
              {article.titleFa}
            </Link>
          </h2>
          <p className="line-clamp-3 text-[12.5px] leading-7 text-[#5a5a5a]">{article.excerpt}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <Meta article={article} />
            <Link
              href={`/magazine/${article.slug}`}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-brand-deep transition hover:gap-2"
            >
              خواندن مقاله
              <ArrowUpLeft className="size-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-[20px] border border-brand-line bg-white transition duration-300 hover:-translate-y-1 hover:border-[#F1E3CB] hover:shadow-lift',
        className,
      )}
    >
      <Link href={`/magazine/${article.slug}`} className="relative block h-36 overflow-hidden md:h-40">
        <ArticleCover article={article} />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {article.category ? (
          <Link
            href={`/magazine?cat=${article.category.slug}`}
            className="text-[10.5px] font-semibold text-brand-deep transition hover:text-brand-orange"
          >
            {article.category.nameFa}
          </Link>
        ) : (
          <span className="text-[10.5px] font-semibold text-brand-muted">مقاله</span>
        )}
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.9em] text-[13.5px] font-bold leading-6 text-brand-ink">
          <Link href={`/magazine/${article.slug}`} className="transition hover:text-brand-deep">
            {article.titleFa}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-6 text-brand-muted">{article.excerpt}</p>
        <div className="mt-auto pt-3">
          <Meta article={article} />
        </div>
      </div>
    </article>
  );
}
