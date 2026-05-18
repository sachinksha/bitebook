import { createContext, useContext } from 'react';
import type { User } from 'firebase/auth';
import type {
  MealEntry,
  MealEntryInput,
  MealEntryUpdate,
  Suggestions,
  MealContextState,
  ToastVariant,
} from '../types';

export interface AppContextType {
  data: MealEntry[];
  loading: boolean;
  saveMeal: (entry: MealEntryInput) => Promise<void>;
  updateEntry: (id: string, entry: MealEntryUpdate) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  replaceAll: (rows: MealEntryInput[]) => Promise<void>;
  clearAll: () => Promise<void>;
  suggestions: Suggestions;
  streak: number;
}

export interface ToastContextType {
  show: (message: string, variant?: ToastVariant) => void;
}

export interface MealContextType {
  context: MealContextState;
  setContext: (partial: Partial<MealContextState>) => void;
  resetContext: () => void;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
}

export const AppContext = createContext<AppContextType | null>(null);
export const ToastContext = createContext<ToastContextType | null>(null);
export const MealContext = createContext<MealContextType | null>(null);
export const AuthContext = createContext<AuthContextType | null>(null);

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppContext.Provider');
  return ctx;
};

export const useToastCtx = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastCtx must be used inside ToastContext.Provider');
  return ctx;
};

export const useMealCtx = (): MealContextType => {
  const ctx = useContext(MealContext);
  if (!ctx) throw new Error('useMealCtx must be used inside MealContext.Provider');
  return ctx;
};

export const useAuth = (): AuthContextType | null => useContext(AuthContext);
