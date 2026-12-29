import { useRouter } from 'expo-router';

/** Goes back, or to the Round when the screen was opened directly from a link. */
export function useLeave() {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
}
