import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * The current time, refreshed when a screen is opened or the app comes back to
 * the front. Without this, an app left open overnight would still say "today".
 */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useFocusEffect(useCallback(() => setNow(Date.now()), []));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);

  return now;
}
