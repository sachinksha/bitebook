export type MealType = 'Breakfast' | 'Lunch' | 'Dinner';
export type EntryType = 'Home' | 'Ordered' | 'Skipped';
export type MadeByType = 'person' | 'restaurant';
export type OrderType = 'dine-in' | 'delivery';
export type ToastVariant = 'success' | 'error';
export type SortField = 'date' | 'mealType' | 'madeBy' | 'dish';
export type SortDirection = 'asc' | 'desc';
export type ThemeValue = 'system' | 'light' | 'dark';

export interface MealEntry {
  id: string;
  userId: string;
  date: string;
  meal: MealType;
  type: EntryType;
  dish: string;
  preparedBy: string;
  madeByType: MadeByType;
  orderType: OrderType;
}

export type MealEntryInput = Omit<MealEntry, 'id' | 'userId'>;
export type MealEntryUpdate = Partial<Omit<MealEntry, 'id' | 'userId'>>;

export interface Suggestions {
  dishes: string[];
  persons: string[];
  topDish: string;
  topPerson: string;
}

export interface FilterConfig {
  mealType: MealType | null;
  madeByType: MadeByType | null;
  orderType: OrderType | null;
  foodSearch: string;
}

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface MealContextState {
  mealType: MealType | null;
  madeByType: MadeByType;
  orderType: OrderType;
}

export interface ToastState {
  msg: string;
  variant: ToastVariant;
  id: number;
}
