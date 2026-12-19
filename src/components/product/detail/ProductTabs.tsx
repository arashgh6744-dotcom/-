'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, FlaskConical, Gauge, MessageSquareQuote, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS: Record<string, typeof BookOpen> = {
  story: BookOpen,
  specs: ScrollText,
  notes: FlaskConical,
  character: Gauge,
  reviews: MessageSquareQuote,
};

export type ProductTab = { key: string; label: string; badge?: string | null; content: ReactNode };

/**
 * Product information tabs. Every existing section (story, specs, pyramid,
 * character, reviews) keeps its full content — it is only re-grouped so the
 * buy box stays reachable and no one has to scroll the whole page.
 */
export function ProductTabs({ tabs }: { tabs: ProductTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key ?? '');
  const keys = tabs.map((t) => t.key).join(',');

  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && tabs.some((t) => t.key === hash)) setActive(hash);
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys]);

  const current = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!current) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label="اطلاعات محصول"
        className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:flex-wrap md:gap-2"
      >
        {tabs.map((tab) => {
          const Icon = ICONS[tab.key] ?? BookOpen;
          const isActive = tab.key === current.key;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              id={`tab-${tab.key}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.key}`}
              onClick={() => setActive(tab.key)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-semibold transition',
                isActive
                  ? 'border-brand-ink bg-brand-ink text-[#FFF8EC] shadow-soft'
                  : 'border-brand-line bg-brand-surface text-brand-soft hover:border-brand-gold hover:text-brand-ink',
              )}
            >
              <Icon className="size-4" strokeWidth={1.7} />
              {tab.label}
              {tab.badge && (
                <span
                  className={cn(
                    'num rounded-full px-1.5 text-[10px]',
                    isActive ? 'bg-white/15 text-[#FFF8EC]' : 'bg-brand-cream text-brand-muted',
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${current.key}`}
        aria-labelledby={`tab-${current.key}`}
        className="mt-5 animate-fade-in"
      >
        {current.content}
      </div>
    </div>
  );
}
