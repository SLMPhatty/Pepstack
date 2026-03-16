import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setPremium as savePremium, getUserProfile } from '../utils/storage';

interface PremiumState {
  isPremium: boolean;
  loading: boolean;
  unlock: () => Promise<void>;
  restore: () => Promise<void>;
}

const PremiumContext = createContext<PremiumState>({
  isPremium: false,
  loading: true,
  unlock: async () => {},
  restore: async () => {},
});

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserProfile().then((p) => {
      setIsPremium(p.isPremium);
      setLoading(false);
    });
  }, []);

  const unlock = useCallback(async () => {
    await savePremium(true);
    setIsPremium(true);
  }, []);

  const restore = useCallback(async () => {
    const p = await getUserProfile();
    setIsPremium(p.isPremium);
  }, []);

  return (
    <PremiumContext.Provider value={{ isPremium, loading, unlock, restore }}>
      {children}
    </PremiumContext.Provider>
  );
}

export function usePremium() {
  return useContext(PremiumContext);
}
