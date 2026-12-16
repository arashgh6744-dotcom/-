import Link from 'next/link';
import { ChevronLeft, Home } from 'lucide-react';

export type Crumb = { label: string; href?: string };

/**
 * RTL breadcrumb trail + BreadcrumbList structured data.
 * The current page is rendered as plain text; ancestors are links.
 */
export function Breadcrumbs({ items, origin }: { items: Crumb[]; origin: string }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${origin}${item.href}` } : {}),
    })),
  };

  return (
    <>
      <nav aria-label="مسیر صفحه" className="hide-scrollbar overflow-x-auto">
        <ol className="flex items-center gap-1.5 whitespace-nowrap text-[12px] text-brand-muted">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                {index === 0 && <Home className="size-3.5 shrink-0" />}
                {item.href && !isLast ? (
                  <Link href={item.href} className="transition hover:text-brand-deep">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-brand-ink' : undefined}>
                    {item.label}
                  </span>
                )}
                {!isLast && <ChevronLeft className="size-3.5 shrink-0 opacity-60" />}
              </li>
            );
          })}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
