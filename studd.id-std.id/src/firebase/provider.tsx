'use client';

import { createContext, useContext } from 'react';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { FirebaseClientProvider } from './client-provider';

type FirebaseContextValue = {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
};

export const FirebaseContext = createContext<FirebaseContextValue>({
  firebaseApp: null,
  auth: null,
  firestore: null,
});

export const useFirebase = () => useContext(FirebaseContext);

export const useFirebaseApp = () => {
  const { firebaseApp } = useFirebase();

  if (!firebaseApp) {
    throw new Error('useFirebaseApp must be used within a FirebaseProvider');
  }

  return firebaseApp;
};

export const useAuth = () => {
  const { auth } = useFirebase();

  if (!auth) {
    throw new Error('useAuth must be used within a FirebaseProvider');
  }

  return auth;
};

export const useFirestore = () => {
  const { firestore } = useFirebase();

  if (!firestore) {
    throw new Error('useFirestore must be used within a FirebaseProvider');
  }

  return firestore;
};

export function FirebaseProvider({
  children,
  firebaseApp,
  auth,
  firestore,
}: {
  children: React.ReactNode;
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}) {
  return (
    <FirebaseContext.Provider value={{ firebaseApp, auth, firestore }}>
      {children}
    </FirebaseContext.Provider>
  );
}

// This is the root provider for the Firebase context.
// It will be used in the root layout of the application.
// It wraps the FirebaseClientProvider to ensure that Firebase is
// initialized only once.
export function RootFirebaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FirebaseClientProvider>{children}</FirebaseClientProvider>;
}
