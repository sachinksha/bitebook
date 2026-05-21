import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { User } from 'firebase/auth';
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  setPersistence,
  browserLocalPersistence,
  indexedDBLocalPersistence,
} from 'firebase/auth';
import { auth } from '../firebase';

const provider = new GoogleAuthProvider();

interface FirebaseAuthError {
  code: string;
  message: string;
}

function isFirebaseAuthError(error: unknown): error is FirebaseAuthError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as Record<string, unknown>).code === 'string'
  );
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const loading = ref(true);
  const authError = ref<string | null>(null);

  const configurePersistence = async (): Promise<void> => {
    try {
      await setPersistence(auth, browserLocalPersistence);
    } catch {
      try {
        await setPersistence(auth, indexedDBLocalPersistence);
      } catch {
        // Auth persistence may be limited on restricted browsers
      }
    }
  };

  void configurePersistence();

  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser;
    loading.value = false;
  });

  const login = async (): Promise<void> => {
    try {
      authError.value = null;
      await signInWithPopup(auth, provider);
    } catch (error: unknown) {
      console.error('Login error:', error);
      if (isFirebaseAuthError(error)) {
        if (error.code === 'auth/unauthorized-domain') {
          authError.value =
            'Login failed because this domain is not authorized in Firebase. Add your app domain in Firebase Authentication settings.';
        } else if (
          error.code === 'auth/operation-not-supported-in-this-environment' ||
          error.code === 'auth/invalid-persistence-type' ||
          error.code === 'auth/unauthorized-continue-uri'
        ) {
          authError.value =
            'Login failed because the browser is blocking storage or the auth flow cannot save initial state. Try normal/private browsing settings or allow site storage.';
        } else {
          authError.value =
            'Login failed. If you are on iOS or Safari, please make sure browser storage is enabled.';
        }
      } else {
        authError.value = 'An unexpected error occurred during login.';
      }
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error: unknown) {
      console.error('Logout error:', error);
    }
  };

  return { user, loading, authError, login, logout };
});
