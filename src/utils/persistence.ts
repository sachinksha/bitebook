import type { MealEntry, MadeByType, OrderType } from '../types';

const KEY = 'bitebook_v3';

export const loadData = (): MealEntry[] => {
  try {
    const raw =
      localStorage.getItem(KEY) ??
      localStorage.getItem('bitebook_v2') ??
      localStorage.getItem('foodData') ??
      '[]';
    const data = JSON.parse(raw) as MealEntry[];
    const migrated = migrateData(data);
    if (JSON.stringify(data) !== JSON.stringify(migrated)) {
      persistData(migrated);
    }
    return migrated;
  } catch {
    return [];
  }
};

export const migrateData = (data: MealEntry[]): MealEntry[] =>
  data.map((entry) => ({
    ...entry,
    madeByType: (entry.madeByType ?? 'person') as MadeByType,
    orderType: (entry.orderType ?? 'dine-in') as OrderType,
  }));

export const persistData = (data: MealEntry[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Ignore write failures when localStorage is unavailable
  }
};
