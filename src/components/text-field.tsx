import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fontSize, radius, spacing, TAP_SIZE, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, hint, error, multiline, ...input }: Props) {
  const theme = useTheme();
  const note = error ?? hint;

  return (
    <View style={styles.field}>
      <AppText bold>{label}</AppText>
      <TextInput
        {...input}
        multiline={multiline}
        accessibilityLabel={label}
        accessibilityHint={note}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            color: theme.text,
            backgroundColor: theme.surface,
            borderColor: error === undefined ? theme.border : theme.danger,
          },
        ]}
      />
      {note !== undefined && (
        <AppText
          role={error === undefined ? undefined : 'alert'}
          size="small"
          color={error === undefined ? 'textMuted' : 'danger'}>
          {note}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  input: {
    minHeight: TAP_SIZE,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    fontSize: fontSize.body,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
});
