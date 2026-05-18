import { useState, useCallback, useMemo, useEffect } from 'react';
import { useAuth } from '../context/contexts';
import { db } from '../firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
  orderBy,
} from 'firebase/firestore';
import type { MealEntry, MealEntryInput, MealEntryUpdate, Suggestions } from '../types';

export function useFoodData() {
  const auth = useAuth();
  const user = auth?.user ?? null;
  const [data, setData] = useState<MealEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user) {
      setData([]);
      setLoading(false);
      return;
    }

    const fetchData = async (): Promise<void> => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'meals'),
          where('userId', '==', user.uid),
          orderBy('date', 'desc'),
        );
        const querySnapshot = await getDocs(q);
        const meals = querySnapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MealEntry, 'id'>),
        }));
        setData(meals);
      } catch (error: unknown) {
        console.error('Error fetching meals:', error);
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [user]);

  const saveMeal = useCallback(
    async (entry: MealEntryInput): Promise<void> => {
      if (!user) return;
      try {
        const mealWithUser = { ...entry, userId: user.uid };
        const docRef = await addDoc(collection(db, 'meals'), mealWithUser);
        setData((prev) => [...prev, { id: docRef.id, ...mealWithUser }]);
      } catch (error: unknown) {
        console.error('Error saving meal:', error);
      }
    },
    [user],
  );

  const updateEntry = useCallback(
    async (id: string, entry: MealEntryUpdate): Promise<void> => {
      if (!user) return;
      try {
        const docRef = doc(db, 'meals', id);
        await updateDoc(docRef, entry);
        setData((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...entry } : item)),
        );
      } catch (error: unknown) {
        console.error('Error updating meal:', error);
      }
    },
    [user],
  );

  const deleteEntry = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      try {
        await deleteDoc(doc(db, 'meals', id));
        setData((prev) => prev.filter((item) => item.id !== id));
      } catch (error: unknown) {
        console.error('Error deleting meal:', error);
      }
    },
    [user],
  );

  const replaceAll = useCallback(
    async (rows: MealEntryInput[]): Promise<void> => {
      if (!user) return;
      try {
        const batch = writeBatch(db);
        const q = query(collection(db, 'meals'), where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        querySnapshot.docs.forEach((d) => {
          batch.delete(d.ref);
        });
        rows.forEach((row) => {
          const newDocRef = doc(collection(db, 'meals'));
          batch.set(newDocRef, { ...row, userId: user.uid });
        });
        await batch.commit();
        const newMeals: MealEntry[] = rows.map((row, index) => ({
          id: `temp-${index}`,
          ...row,
          userId: user.uid,
        }));
        newMeals.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );
        setData(newMeals);
      } catch (error: unknown) {
        console.error('Error replacing all meals:', error);
      }
    },
    [user],
  );

  const clearAll = useCallback(async (): Promise<void> => {
    if (!user) return;
    try {
      const q = query(collection(db, 'meals'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map((d) => deleteDoc(d.ref));
      await Promise.all(deletePromises);
      setData([]);
    } catch (error: unknown) {
      console.error('Error clearing meals:', error);
    }
  }, [user]);

  const suggestions = useMemo((): Suggestions => {
    const dc: Record<string, number> = {};
    const pc: Record<string, number> = {};
    data.forEach((r) => {
      if (r.dish) dc[r.dish] = (dc[r.dish] ?? 0) + 1;
      if (r.preparedBy) pc[r.preparedBy] = (pc[r.preparedBy] ?? 0) + 1;
    });
    const rank = (obj: Record<string, number>): string[] =>
      Object.keys(obj).sort((a, b) => (obj[b] ?? 0) - (obj[a] ?? 0));
    return {
      dishes: rank(dc),
      persons: rank(pc),
      topDish: rank(dc)[0] ?? '',
      topPerson: rank(pc)[0] ?? '',
    };
  }, [data]);

  const streak = useMemo((): number => {
    const logged = new Set(
      data.filter((r) => r.type !== 'Skipped').map((r) => r.date),
    );
    let n = 0;
    const d = new Date();
    while (logged.has(d.toISOString().split('T')[0])) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }, [data]);

  return {
    data,
    loading,
    saveMeal,
    updateEntry,
    deleteEntry,
    replaceAll,
    clearAll,
    suggestions,
    streak,
  };
}
