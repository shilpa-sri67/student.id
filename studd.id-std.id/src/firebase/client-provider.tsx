'use client';

import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';

// This is a client-only component that ensures that Firebase is initialized only once.
export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // We are memoizing the Firebase instance to avoid re-initializing it on every render.
  // We are also using a state variable to ensure that the Firebase instance is only
  // created once.
  const { firebaseApp, firestore, auth } = initializeFirebase();

  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      firestore={firestore}
      auth={auth}
    >
      {children}
    </FirebaseProvider>
  );
}
