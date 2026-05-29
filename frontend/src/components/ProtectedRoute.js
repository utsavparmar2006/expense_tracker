'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext.js';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, publicOnly = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user && !publicOnly) {
      // Trying to access a private page (like /dashboard) while unauthenticated
      router.push('/');
    } else if (user && publicOnly) {
      // Trying to access a public auth page (like / or /register) while already logged in
      router.push('/dashboard');
    }
  }, [user, loading, publicOnly, router]);

  // Show a professional, premium enterprise loader while verifying the user session
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0e12] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="animate-spin text-emerald-400" size={36} />
        <span className="text-sm font-semibold tracking-wider text-slate-400 animate-pulse uppercase">
          Verifying security keys...
        </span>
      </div>
    );
  }

  // Prevent flash of secure content if unauthenticated trying to access private page
  if (!user && !publicOnly) {
    return null;
  }

  // Prevent flash of login screen if authenticated trying to access public auth page
  if (user && publicOnly) {
    return null;
  }

  return <>{children}</>;
}
