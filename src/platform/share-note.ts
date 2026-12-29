import { Alert, Platform, Share } from 'react-native';

function tell(message: string) {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(message);
}

/**
 * Opens the device's own share sheet, so the note can go out by text, email or
 * chat. ThankRound itself never sends anything. Many desktop browsers have no
 * share sheet: there the note is copied instead, and the person is told.
 */
export async function shareNote(message: string): Promise<void> {
  try {
    if (Platform.OS === 'web' && !navigator.share) {
      await navigator.clipboard.writeText(message);
      tell('Note copied. Paste it into a message.');
      return;
    }
    await Share.share({ message });
  } catch (error) {
    // Browsers report a closed share sheet as an error. That is a choice, not a failure.
    if (error instanceof Error && error.name === 'AbortError') return;
    tell('This device can’t share the note. You can still find it under Notes.');
  }
}
