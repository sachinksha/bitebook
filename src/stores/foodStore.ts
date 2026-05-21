import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useAuthStore } from './authStore';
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

export const useFoodStore = defineStore('food', () => {
  const authStore = useAuthStore();
  const data = ref<MealEntry[]>([]);
  const loading = ref(true);

  const fetchData = async (): Promise<void> => {
    if (!authStore.user) {
      data.value = [];
      loading.value = false;
      return;
    }

    loading.value = true;
    try {
      const q = query(
        collection(db, 'meals'),
        where('userId', '==', authStore.user.uid),
        orderBy('date', 'desc'),
      );
      const querySnapshot = await getDocs(q);
      const meals = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MealEntry, 'id'>),
      }));
      data.value = meals;
    } catch (error: unknown) {
      console.error('Error fetching meals:', error);
    } finally {
      loading.value = false;
    }
  };

  const saveMeal = async (entry: MealEntryInput): Promise<void> => {
    if (!authStore.user) return;
    try {
      const mealWithUser = { ...entry, userId: authStore.user.uid };
      const docRef = await addDoc(collection(db, 'meals'), mealWithUser);
      data.value.unshift({ id: docRef.id, ...mealWithUser });
    } catch (error: unknown) {
      console.error('Error saving meal:', error);
    }
  };

  const updateEntry = async (id: string, entry: MealEntryUpdate): Promise<void> => {
    if (!authStore.user) return;
    try {
      const docRef = doc(db, 'meals', id);
      await updateDoc(docRef, entry);
      const index = data.value.findIndex((item) => item.id === id);
      if (index !== -1) {
        data.value[index] = { ...data.value[index], ...entry };
      }
    } catch (error: unknown) {
      console.error('Error updating meal:', error);
    }
  };

  const deleteEntry = async (id: string): Promise<void> => {
    if (!authStore.user) return;
    try {
      await deleteDoc(doc(db, 'meals', id));
      data.value = data.value.filter((item) => item.id !== id);
    } catch (error: unknown) {
      console.error('Error deleting meal:', error);
    }
  };

  const replaceAll = async (rows: MealEntryInput[]): Promise<void> => {
    if (!authStore.user) return;
    try {
      const batch = writeBatch(db);
      const q = query(
        collection(db, 'meals'),
        where('userId', '==', authStore.user.uid),
      );
      const querySnapshot = await getDocs(q);
      querySnapshot.docs.forEach((d) => {
        batch.delete(d.ref);
      });
      rows.forEach((row) => {
        const newDocRef = doc(collection(db, 'meals'));
        batch.set(newDocRef, { ...row, userId: authStore.user!.uid });
      });
      await batch.commit();
      const newMeals: MealEntry[] = rows.map((row, index) => ({
        id: `temp-${index}`,
        ...row,
        userId: authStore.user!.uid,
      }));
      newMeals.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
      data.value = newMeals;
    } catch (error: unknown) {
      console.error('Error replacing all meals:', error);
    }
  };

  const clearAll = async (): Promise<void> => {
    if (!authStore.user) return;
    try {
      const q = query(
        collection(db, 'meals'),
        where('userId', '==', authStore.user.uid),
      );
      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map((d) => deleteDoc(d.ref));
      await Promise.all(deletePromises);
      data.value = [];
    } catch (error: unknown) {
      console.error('Error clearing meals:', error);
    }
  };

  const suggestions = computed((): Suggestions => {
    const dc: Record<string, number> = {};
    const pc: Record<string, number> = {};
    data.value.forEach((r) => {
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
  });

  const streak = computed((): number => {
    const logged = new Set(
      data.value
        .filter((r) => r.type !== 'Skipped')
        .map((r) => r.date),
    );
    let n = 0;
    const d = new Date();
    while (logged.has(d.toISOString().split('T')[0])) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  });

  return {
    data,
    loading,
    fetchData,
    saveMeal,
    updateEntry,
    deleteEntry,
    replaceAll,
    clearAll,
    suggestions,
    streak,
  };
});
