'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Loads all records once so the dock badge, dashboard and Cmd+K search can share them.
const COLLECTIONS = ['projects', 'services', 'faqs', 'experience', 'messages'];
const Ctx = createContext(null);

export function AdminDataProvider({ children }) {
  const [data, setData] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    setError(false);
    try {
      const entries = await Promise.all(
        COLLECTIONS.map(async (c) => {
          const snap = await getDocs(collection(db, c));
          return [c, snap.docs.map((d) => ({ id: d.id, ...d.data() }))];
        })
      );
      setData(Object.fromEntries(entries));
    } catch (err) {
      console.error('Admin data load failed:', err);
      setError(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ data, loaded, error, refresh }), [data, loaded, error, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdminData must be used inside AdminDataProvider');
  return ctx;
}
