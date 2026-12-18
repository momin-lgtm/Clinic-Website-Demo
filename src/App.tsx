/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminPortalView } from './components/AdminPortalView';
import { HospitalTourView } from './components/HospitalTourView';
import { TopNav } from './components/TopNav';
import type { PublicBootstrapData } from './types/hospital';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    window.location.pathname.startsWith('/admin') ? '/admin' : '/',
  );
  const [data, setData] = useState<PublicBootstrapData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [bookingModalState, setBookingModalState] = useState<{
    open: boolean;
    departmentId?: string;
    doctorId?: string;
  }>({ open: false });
  const [jumpTarget, setJumpTarget] = useState<string | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Unable to load hospital directory.');
      const payload = (await res.json()) as PublicBootstrapData;
      setData(payload);
      if (payload.seoSettings?.metaTitle) {
        document.title = payload.seoSettings.metaTitle;
      }
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to Medora server.');
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname.startsWith('/admin') ? '/admin' : '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setCurrentPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenBooking = useCallback((departmentId?: string, doctorId?: string) => {
    setBookingModalState({ open: true, departmentId, doctorId });
  }, []);

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7FAFC] px-6 text-center text-[#123B60]">
        <h1 className="font-display text-2xl font-bold">Medora Medical Center</h1>
        <p className="mt-2 max-w-md text-sm text-[#123B60]/75">{loadError}</p>
        <button
          type="button"
          onClick={fetchBootstrap}
          className="mt-5 cursor-pointer rounded-lg bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] text-[#123B60]">
        <div className="text-center">
          <p className="font-display text-xl font-bold tracking-tight">Medora</p>
          <p className="mt-1 text-xs text-[#123B60]/65">Preparing architectural hospital experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#123B60]">
      <TopNav
        currentPath={currentPath}
        onNavigate={navigate}
        onJumpToSection={(target) => setJumpTarget(target)}
        onOpenBooking={() => {
          if (currentPath !== '/') {
            navigate('/');
          }
          handleOpenBooking();
        }}
      />

      {currentPath === '/admin' ? (
        <AdminPortalView
          onDataMutated={fetchBootstrap}
          onExitAdmin={() => navigate('/')}
        />
      ) : (
        <HospitalTourView
          data={data}
          bookingModalState={bookingModalState}
          onOpenBookingModal={handleOpenBooking}
          onCloseBookingModal={() => setBookingModalState({ open: false })}
          externalJumpTarget={jumpTarget}
          onClearJumpTarget={() => setJumpTarget(null)}
        />
      )}
    </div>
  );
}
