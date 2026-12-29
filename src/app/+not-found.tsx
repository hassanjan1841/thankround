import { useRouter } from 'expo-router';

import { Button } from '@/components/button';
import { MessageScreen } from '@/components/message-screen';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <MessageScreen title="This page doesn’t exist" message="The link may be old or mistyped.">
      <Button label="Go to the round" onPress={() => router.replace('/')} />
    </MessageScreen>
  );
}
