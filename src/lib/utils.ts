import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type VariantLike = {
  price: number;
  compareAtPrice: number | null;
  stock: number;
};

export function discountPercent(v: { price: number; compareAtPrice: number | null }): number {
  if (!v.compareAtPrice || v.compareAtPrice <= v.price) return 0;
  return Math.round(((v.compareAtPrice - v.price) / v.compareAtPrice) * 100);
}

/** Cheapest active variant — the price shown on grids. */
export function primaryVariant<T extends VariantLike & { isActive?: boolean }>(
  variants: T[],
): T | undefined {
  const active = variants.filter((v) => v.isActive !== false);
  const pool = active.length ? active : variants;
  return [...pool].sort((a, b) => a.price - b.price)[0];
}

export function totalStock(variants: VariantLike[]): number {
  return variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-');
}

export function makeOrderNumber(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ARM-${stamp}-${rand}`;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}
