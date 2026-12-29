import { Alert, Platform } from 'react-native';

type Question = { title: string; message: string; action: string };

/** Asks before something is deleted. Resolves to true only if the person agrees. */
export function confirm({ title, message, action }: Question): Promise<boolean> {
  // Alert.alert does nothing in a browser, so the web version uses the browser's own dialog.
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: action, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
