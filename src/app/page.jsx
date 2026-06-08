'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, useSyncAuth } from '../hooks/useStore.js';

export default function Home() {
  const router = useRouter();
  const syncAuth = useSyncAuth();
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isMounted = useAppStore((state) => state.isMounted);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  useEffect(() => {
    if (isMounted) {
      if (isAuthenticated) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [isMounted, isAuthenticated, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">
      <div className="text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-500 border-t-transparent mx-auto"></div>
        <p className="mt-4 text-slate-400 font-medium text-sm">Authenticating session...</p>
      </div>
    </div>
  );
}
