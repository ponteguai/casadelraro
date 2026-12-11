'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getStore, type StoreProfile } from '@/lib/storefront';

interface StoreState {
  profile: StoreProfile | null;
  /** True until the profile request settles (successfully or not). */
  loading: boolean;
}

const StoreContext = createContext<StoreState>({ profile: null, loading: true });

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>({ profile: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    getStore({ signal: controller.signal })
      .then((profile) => setState({ profile, loading: false }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ profile: null, loading: false });
      });
    return () => controller.abort();
  }, []);

  return <StoreContext.Provider value={state}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  return useContext(StoreContext);
}

export function TestModeBanner() {
  const { profile } = useStore();
  if (!profile?.testMode) return null;
  return (
    <div role="status" className="bg-amber-100 px-4 py-2 text-center text-xs font-medium tracking-wide text-amber-900">
      Loja em modo de teste: nenhum pagamento real é cobrado.
    </div>
  );
}
