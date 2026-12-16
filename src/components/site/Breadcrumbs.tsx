import Link from 'next/link';
import { ChevronLeft, Home } from 'lucide-react';

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="py-4">
      <ol className="flex flex-wrap items-center gap-1 text-[11.5px] text-brand-muted">
        <li>
          <Link href="/" className="flex items-center gap-1 transition hover:text-brand-deep">
            <Home className="size-3" />
            خانه
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1">
            <ChevronLeft className="size-3 text-[#cfc9bf]" />
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="transition hover:text-brand-deep">
                {item.label}
              </Link>
            ) : (
              <span className="text-brand-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
