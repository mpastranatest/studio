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
    
    if (queryRef.current !== q) {
      queryRef.current = q;
    }

    setLoading(true);

    // Perform a fast initial fetch
    getDocs(q)
      .then((snapshot) => {
        const initialData = snapshotToData<T>(snapshot);
        setData(initialData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Initial fetch failed:", err);
        setError(err);
        setLoading(false);
      });

    // Set up the real-time listener for subsequent updates
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const updatedData = snapshotToData<T>(snapshot);
        setData(updatedData);
        if (loading) setLoading(false); // Ensure loading is false after listener provides data
        setError(null);
      },
      (err) => {
        console.error("Real-time listener failed:", err);
        setError(err);
        if (loading) setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [q]);

  return { data, loading, error };
}
