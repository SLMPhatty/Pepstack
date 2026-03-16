import { useState, useEffect, useCallback } from 'react';
import { getUserProfile, completeOnboarding as markComplete } from '../utils/storage';

export function useOnboarding() {
  const [done, setDone] = useState<boolean | null>(null);

  useEffect(() => {
    getUserProfile().then((p) => setDone(p.onboardingComplete));
  }, []);

  const complete = useCallback(async () => {
    await markComplete();
    setDone(true);
  }, []);

  return { onboardingDone: done, completeOnboarding: complete };
}
