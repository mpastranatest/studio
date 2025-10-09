'use client';
import { ReactNode } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';

let firebase: ReturnType<typeof initializeFirebase>;

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  if (!firebase) {
    firebase = initializeFirebase();
  }

  return (
    <FirebaseProvider app={firebase.app} auth={firebase.auth} firestore={firebase.firestore} storage={firebase.storage}>
      {children}
    </FirebaseProvider>
  );
}
