import { Share } from 'react-native';

/**
 * Opens the phone's own share sheet, so the note can go out by text, email or
 * chat. ThankRound itself never sends anything. Returns false if there is no
 * share sheet, for example in some desktop browsers.
 */
export async function shareNote(message: string): Promise<boolean> {
  try {
    await Share.share({ message });
    return true;
  } catch (error) {
    // Browsers report a closed share sheet as an error. That is a choice, not a failure.
    return error instanceof Error && error.name === 'AbortError';
  }
}
