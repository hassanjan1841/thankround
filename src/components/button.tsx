import { Pressable, StyleSheet } from 'react-native';

import { radius, spacing, TAP_SIZE, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

type Props = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  /** Said by a screen reader when the visible label is too short on its own. */
  accessibilityLabel?: string;
};

export function Button({ label, onPress, kind = 'primary', disabled = false, accessibilityLabel }: Props) {
  const theme = useTheme();
  const look = {
    primary: { backgroundColor: theme.primary, borderColor: theme.primary, text: 'onPrimary' },
    secondary: { backgroundColor: 'transparent', borderColor: theme.border, text: 'text' },
    danger: { backgroundColor: 'transparent', borderColor: theme.danger, text: 'danger' },
  } as const;
  const { text, ...colors } = look[kind];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, colors, (pressed || disabled) && styles.faded]}>
      <AppText bold color={text}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TAP_SIZE,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faded: { opacity: 0.6 },
});
