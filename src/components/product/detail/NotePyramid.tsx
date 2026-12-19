'use client';

import { useState } from 'react';
import { ChevronDown, Droplets, X } from 'lucide-react';
import { NOTE_TYPE_LABEL, NOTE_TYPE_SUB } from '@/lib/labels';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';
import type { DetailNote } from './types';

type TierType = 'TOP' | 'HEART' | 'BASE';

const TIERS: Array<{
  type: TierType;
  short: string;
  bg: string;
  ink: string;
  clip: string;
  time: string;
}> = [
  {
    type: 'TOP',
    short: 'آغازین',
    bg: '#FCE3C0',
    ink: '#7A5A22',
    clip: 'polygon(50% 0%, 67% 100%, 33% 100%)',
    time: '۰ تا ۱۵ دقیقه',
  },
  {
    type: 'HEART',
    short: 'میانی',
    bg: '#F8DDE7',
    ink: '#8A4A62',
    clip: 'polygon(33% 0%, 67% 0%, 83.5% 100%, 16.5% 100%)',
    time: '۱۵ دقیقه تا ۳ ساعت',
  },
  {
    type: 'BASE',
    short: 'پایه',
    bg: '#E9E4D8',
    ink: '#5C5A44',
    clip: 'polygon(16.5% 0%, 83.5% 0%, 100% 100%, 0% 100%)',
    time: '۳ ساعت به بعد',
  },
];

/**
 * Signature feature — the interactive fragrance pyramid.
 * Tiers highlight as they become active; every note is a real chip that
 * opens a detail panel with its Persian/English name and description.
 * The evolution timeline below mirrors the pyramid order.
 */
export function NotePyramid({ notes }: { notes: DetailNote[] }) {
  const [activeTier, setActiveTier] = useState<TierType>('TOP');
  const [selectedNote, setSelectedNote] = useState<DetailNote | null>(null);

  const byType = (type: TierType) => notes.filter((n) => n.type === type);
  const hasAny = TIERS.some((t) => byType(t.type).length > 0);

  if (!hasAny) {
    return (
      <p className="rounded-2xl border border-dashed border-brand-line bg-white p-6 text-center text-sm text-brand-muted">
        نُت‌های این رایحه هنوز ثبت نشده است.
      </p>
    );
  }

  const chooseNote = (note: DetailNote) => {
    setSelectedNote((prev) => (prev?.slug === note.slug ? null : note));
    setActiveTier(note.type);
  };

  return (
    <div>
      <div className="grid gap-5 md:grid-cols-[minmax(0,290px)_minmax(0,1fr)] md:items-center md:gap-10">
        {/* pyramid visual — desktop only */}
        <div className="hidden flex-col items-center md:flex">
          {TIERS.map((tier, i) => (
            <button
              key={tier.type}
              type="button"
              aria-pressed={activeTier === tier.type}
              aria-label={`نمایش نُت‌های ${tier.short}`}
              onClick={() => setActiveTier(tier.type)}
              style={{ clipPath: tier.clip, backgroundColor: tier.bg }}
              className="relative block h-[74px] w-[290px] transition-transform duration-300 hover:scale-[1.02]"
            >
              <span
                className={cn(
                  'absolute inset-0 bg-[#F49A16] transition-opacity duration-500',
                  activeTier === tier.type ? 'opacity-30' : 'opacity-0',
                )}
              />
              <span
                className="absolute inset-x-0 text-center text-[11px] font-bold tracking-wide transition-transform duration-300"
                style={{ bottom: i === 0 ? '10px' : undefined, top: i === 0 ? undefined : '12px', color: tier.ink }}
              >
                {tier.short}
              </span>
            </button>
          ))}
          <p className="mt-3 text-[11px] text-brand-muted">برای مشاهده نُت‌ها روی هر طبقه کلیک کنید</p>
        </div>

        {/* tier blocks with note chips */}
        <div className="flex flex-col gap-3">
          {TIERS.map((tier) => {
            const tierNotes = byType(tier.type);
            const isActive = activeTier === tier.type;
            return (
              <div
                key={tier.type}
                onMouseEnter={() => setActiveTier(tier.type)}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-white transition-all duration-300',
                  isActive ? 'border-brand-orange shadow-soft' : 'border-brand-line',
                )}
              >
                {/* mobile band keeps the tier metaphor */}
                <span aria-hidden className="block h-1.5 w-full md:hidden" style={{ backgroundColor: tier.bg }} />

                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      aria-hidden
                      className={cn('size-2.5 rounded-full transition-transform duration-300', isActive && 'scale-125')}
                      style={{ backgroundColor: tier.bg }}
                    />
                    <h3 className="text-[13.5px] font-bold text-brand-ink">{NOTE_TYPE_LABEL[tier.type]}</h3>
                    {tierNotes.length > 0 && (
                      <span className="num text-[11px] text-brand-muted">{faNumber(tierNotes.length)} نُت</span>
                    )}
                    <span className="hidden text-[11px] text-brand-muted md:inline">· {NOTE_TYPE_SUB[tier.type]}</span>
                  </div>

                  {tierNotes.length > 0 ? (
                    <div className="mt-3.5 grid grid-cols-4 gap-1.5 sm:grid-cols-5 md:grid-cols-6">
                      {tierNotes.map((note) => {
                        const isSelected = selectedNote?.slug === note.slug;
                        return (
                          <button
                            key={note.slug}
                            type="button"
                            onClick={() => chooseNote(note)}
                            aria-pressed={isSelected}
                            className={cn(
                              'flex flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 transition',
                              isSelected ? 'bg-brand-cream ring-1 ring-brand-gold' : 'hover:bg-brand-cream/70',
                            )}
                          >
                            <span
                              className="grid size-[52px] place-items-center overflow-hidden rounded-full border border-brand-line bg-white shadow-[0_8px_18px_-16px_rgba(36,30,23,0.6)]"
                              style={{ boxShadow: isSelected ? `0 0 0 2px ${tier.bg}` : undefined }}
                            >
                              {note.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={note.imageUrl}
                                  alt={note.nameFa}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Droplets className="size-5" style={{ color: tier.ink }} strokeWidth={1.6} />
                              )}
                            </span>
                            <span className="line-clamp-2 text-center text-[11px] font-medium leading-4 text-brand-ink">
                              {note.nameFa}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 text-[12px] text-brand-muted">نُتی برای این طبقه ثبت نشده است.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* note detail panel */}
      {selectedNote && (
        <div className="mt-4 animate-fade-in rounded-2xl border border-brand-gold/50 bg-[#FFFBF2] p-4 md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-brand-ink">{selectedNote.nameFa}</p>
              <p dir="ltr" className="mt-0.5 text-left text-[12px] font-medium text-brand-muted">
                {selectedNote.nameEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNote(null)}
              aria-label="بستن توضیح نُت"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-brand-muted shadow-soft transition hover:text-brand-ink"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-7 text-[#555]">
            {selectedNote.description ?? 'توضیحی برای این نُت ثبت نشده است.'}
          </p>
        </div>
      )}

      {/* evolution timeline */}
      <div className="mt-8">
        <p className="eyebrow">
          <ChevronDown className="size-3.5" />
          سیر تحول رایحه
        </p>
        <div className="relative mt-4">
          <div
            aria-hidden
            className="absolute top-[15px] inset-x-4 h-0.5 bg-gradient-to-l from-[#FCE3C0] via-[#F8DDE7] to-[#E9E4D8]"
          />
          <ol className="relative flex items-start justify-between">
            {TIERS.map((tier) => {
              const isActive = activeTier === tier.type;
              return (
                <li key={tier.type} className="flex w-1/3 flex-col items-center gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => setActiveTier(tier.type)}
                    aria-pressed={isActive}
                    aria-label={`${NOTE_TYPE_LABEL[tier.type]} — ${tier.time}`}
                    className={cn(
                      'z-10 grid size-8 place-items-center rounded-full border-2 bg-white text-[10px] font-bold shadow-soft transition-all duration-300',
                      isActive && 'scale-110',
                    )}
                    style={{ borderColor: tier.bg, color: tier.ink, backgroundColor: isActive ? tier.bg : '#fff' }}
                  >
                    {faNumber(TIERS.indexOf(tier) + 1)}
                  </button>
                  <span className="text-[12px] font-bold text-brand-ink">{tier.short}</span>
                  <span className="num px-1 text-[10.5px] leading-4 text-brand-muted">{tier.time}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}