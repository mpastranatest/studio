'use client';
import { useState, useEffect, useRef } from 'react';
import { onSnapshot, getDoc, type DocumentReference, type DocumentData, type FirestoreError } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export interface UseDocOptions<T> {
  // onData: (data: T | null) => void;
  // onError?: (error: FirestoreError) => void;
}

export function useDoc<T extends DocumentData>(
  ref: DocumentReference | null,
  options?: UseDocOptions<T>
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const refRef = useRef(ref);

  useEffect(() => {
    if (!ref) {
      setData(null);
      setLoading(false);
      return;
    }

    if (refRef.current?.path !== ref.path) {
      refRef.current = ref;
    }

    setLoading(true);

    // Perform a fast initial fetch
    getDoc(ref)
      .then((docSnap) => {
        if (docSnap.exists()) {
          setData({ ...docSnap.data(), id: docSnap.id } as T);
        } else {
          setData(null);
        }
      })
      .catch((err) => {
        console.error("Initial doc fetch failed:", err);
        setError(err);
        const permissionError = new FirestorePermissionError({
            path: ref.path,
            operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
      }).finally(() => {
        setLoading(false); // Ensure loading is false after initial attempt
      });


    const unsubscribe = onSnapshot(
      ref,
      (doc) => {
        if (doc.exists()) {
          setData({ ...doc.data(), id: doc.id } as T);
        } else {
          setData(null);
        }
        setError(null);
        if (loading) setLoading(false);
      },
      (err) => {
        console.error("Real-time listener for doc failed:", err);
        setError(err);
        const permissionError = new FirestorePermissionError({
            path: ref.path,
            operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        if (loading) setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [ref]);

  return { data, loading, error };
}
