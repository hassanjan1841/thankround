import { useRouter } from 'expo-router';

import { Button } from './button';
import { MessageScreen } from './message-screen';

/** Shown when a link points to someone who was removed or never existed. */
export function PersonMissing() {
  const router = useRouter();
  return (
    <MessageScreen title="Not on your team" message="This person was removed, or the link is wrong.">
      <Button label="Go to the round" onPress={() => router.dismissTo('/')} />
    </MessageScreen>
  );
}
