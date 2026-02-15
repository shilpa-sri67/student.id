'use client';

import { useEffect, useState, useMemo } from 'react';
import type {
  FirestoreError,
  Query,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';

export type UseCollectionOptions = {
  listen: boolean;
};

const DEFAULT_OPTIONS: UseCollectionOptions = {
  listen: true,
};

// Helper to create a stable dependency from a Firestore query
const getStableQueryKey = (q: Query<any> | null) => {
  if (!q) return null;
  
  // @ts-ignore - _query is a private but stable property we can use
  const internalQuery = q._query;
  if (!internalQuery) return q.path;

  const path = internalQuery.path.segments.join('/');
  
  const filters = internalQuery.explicitOrderBy.map((f:any) => `${f.field.segments.join('.')}:${f.dir}`).join(',');

  const constraints = internalQuery.filters.map((f:any) => `${f.field.segments.join('.')}${f.op}${f.value}`).join(',');

  return `${path}|${filters}|${constraints}`;
}


export function useCollection<T>(
  query: Query<T> | null,
  options: UseCollectionOptions = DEFAULT_OPTIONS
) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const stableQueryKey = useMemo(() => getStableQueryKey(query), [query]);

  useEffect(() => {
    if (!query) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const docs = snapshot.docs.map(
          (doc) => ({ docId: doc.id, ...doc.data() } as unknown as T)
        );
        setData(docs);
        setLoading(false);
        setError(null);
      },
      (err: FirestoreError) => {
        console.error(`Error fetching collection:`, err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [stableQueryKey]);

  return { data, loading, error };
}
