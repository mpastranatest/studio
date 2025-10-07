'use client';
import { useState, useEffect, useRef } from 'react';
import { onSnapshot, query, collection, where, getDocs, type Query, type DocumentData, type FirestoreError } from 'firebase/firestore';

export interface UseCollectionOptions<T> {
  // onData: (data: T[]) => void;
  // onError?: (error: FirestoreError) => void;
}

function snapshotToData<T>(snapshot: any): T[] {
  const data: T[] = [];
  snapshot.forEach((doc: any) => {
    data.push({ ...doc.data(), id: doc.id });
  });
  return data;
}

export function useCollection<T extends DocumentData>(
  q: Query | null,
  options?: UseCollectionOptions<T>
) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const queryRef = useRef(q);

  useEffect(() => {
    if (!q) {
      setData([]);
      setLoading(false);
      return;
    }
    
    // Check if query has changed
    if (queryRef.current !== q) {
      queryRef.current = q;
    }

    setLoading(true);
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshotToData<T>(snapshot);
        setData(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [q]);

  return { data, loading, error };
}
