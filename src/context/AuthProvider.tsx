import { useState, useEffect } from 'react';
import type { PropsWithChildren } from 'react';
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
import { AuthContext } from './contexts';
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

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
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

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (): Promise<void> => {
    try {
      setAuthError(null);
      await signInWithPopup(auth, provider);
    } catch (error: unknown) {
      console.error('Login error:', error);
      if (isFirebaseAuthError(error)) {
        if (error.code === 'auth/unauthorized-domain') {
          setAuthError(
            'Login failed because this domain is not authorized in Firebase. Add your app domain in Firebase Authentication settings.',
          );
        } else if (
          error.code === 'auth/operation-not-supported-in-this-environment' ||
          error.code === 'auth/invalid-persistence-type' ||
          error.code === 'auth/unauthorized-continue-uri'
        ) {
          setAuthError(
            'Login failed because the browser is blocking storage or the auth flow cannot save initial state. Try normal/private browsing settings or allow site storage.',
          );
        } else {
          setAuthError(
            'Login failed. If you are on iOS or Safari, please make sure browser storage is enabled.',
          );
        }
      } else {
        setAuthError('An unexpected error occurred during login.');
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

  const value = {
    user,
    loading,
    login,
    logout,
    authError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
