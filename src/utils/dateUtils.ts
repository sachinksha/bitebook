import type { MealType } from '../types';

export const today = (): string => new Date().toISOString().split('T')[0]!;

export const addDays = (s: string, n: number): string => {
  const d = new Date(s);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0]!;
};

export const daysAgo = (n: number): string => addDays(today(), -n);

export const fmtShort = (s: string): string => {
  const d = new Date(s);
  return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
};

export const fmtWday = (s: string, short = true): string =>
  new Date(s).toLocaleDateString('en-IN', {
    weekday: short ? 'short' : 'long',
  });

export const fmtLong = (s: string): string =>
  new Date(s).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export const MEAL_ORDER: Record<MealType, number> = {
  Breakfast: 1,
  Lunch: 2,
  Dinner: 3,
};
