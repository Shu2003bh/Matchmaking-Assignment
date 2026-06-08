'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, useSyncAuth } from '../../hooks/useStore.js';
import { Heart, Lock, User, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const syncAuth = useSyncAuth();
  const login = useAppStore((state) => state.login);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isMounted = useAppStore((state) => state.isMounted);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  useEffect(() => {
    if (isMounted && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isMounted, isAuthenticated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        login(data.user, data.token);
        router.replace('/dashboard');
      } else {
        setError(data.message || 'Authentication failed. Please check your credentials.');
      }
    } catch (err) {
      setError('An error occurred. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-950 font-sans">
      <div className="relative flex flex-col justify-between p-8 lg:p-16 lg:w-5/12 bg-gradient-to-br from-rose-950 via-slate-950 to-indigo-950 overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-900">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>

        <div className="flex items-center gap-2 z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-rose-500 to-amber-500 shadow-lg shadow-rose-500/20">
            <Heart className="h-5 w-5 text-white fill-white/20" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white bg-clip-text">
            Aura<span className="text-rose-400">Match</span>
          </span>
        </div>

        <div className="my-16 lg:my-0 z-10 max-w-md">
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Where Human Intuition Meets Intelligent Compatibility.
          </h1>
          <p className="mt-4 text-base text-slate-400 font-light leading-relaxed">
            The premium operations suite designed exclusively for elite matrimonial relationship managers and matchmakers.
          </p>
        </div>

        <div className="text-xs text-slate-500 z-10">
          &copy; 2026 Aura Match Operations. All rights reserved.
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center items-center px-4 py-12 lg:px-8 bg-slate-950 relative overflow-hidden">
        {/* Floating 3D Abstract Glass Shapes */}
        <div className="absolute top-10 right-10 w-24 h-24 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm animate-float z-0"></div>
        <div className="absolute bottom-12 left-12 w-32 h-32 rounded-full border border-rose-500/20 bg-rose-500/5 backdrop-blur-md animate-float-reverse z-0"></div>
        <div className="absolute top-1/3 left-10 w-16 h-16 rounded-full border border-indigo-500/20 bg-indigo-500/5 backdrop-blur-md animate-float z-0" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/3 right-12 w-20 h-20 rounded-full border border-amber-500/10 bg-amber-500/5 backdrop-blur-sm animate-float-reverse z-0" style={{ animationDelay: '1s' }}></div>

        <div className="w-full max-w-md space-y-8 z-10 perspective-1000">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Sign in to workspace</h2>
            <p className="mt-2 text-sm text-slate-400 font-light">
              Enter your credential details below to access operations dashboard.
            </p>
          </div>

          <div className="bg-slate-900/55 border border-slate-800 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-2xl preserve-3d tilt-card">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-start gap-3 rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <div>{error}</div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Username
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <User className="h-5 w-5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Matchmaker Admin"
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/60 py-3.5 pl-11 pr-4 text-base text-slate-150 placeholder-slate-650 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 transition duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <Lock className="h-5 w-5 text-slate-500" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/60 py-3.5 pl-11 pr-4 text-base text-slate-150 placeholder-slate-650 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 transition duration-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-800 bg-slate-950 text-rose-500 focus:ring-rose-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-300 select-none font-light">
                    Remember me
                  </label>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 py-3.5 text-base font-bold text-white shadow-md hover:from-rose-600 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition duration-200 active:scale-[0.98] disabled:opacity-50 btn-3d cursor-pointer"
                >
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    'Verify Credentials'
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="rounded-2xl bg-slate-900/20 border border-slate-850 p-4 text-center">
            <p className="text-xs text-slate-500">
              Demo Credentials: <span className="font-semibold text-rose-400">Matchmaker Admin</span> / Password: <span className="font-semibold text-rose-450">Password</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
