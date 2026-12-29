import { Pressable, StyleSheet, View } from 'react-native';

import { radius, spacing, TAP_SIZE, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

type Props<Value> = {
  label: string;
  options: readonly { value: Value; label: string }[];
  selected: Value | undefined;
  onSelect: (value: Value) => void;
  error?: string;
  hideLabel?: boolean;
};

/** Pick exactly one of a few options. Used for shifts, reasons, filters and settings. */
export function ChoiceGroup<Value extends string | number>({
  label,
  options,
  selected,
  onSelect,
  error,
  hideLabel = false,
}: Props<Value>) {
  const theme = useTheme();

  return (
    <View style={styles.group}>
      {!hideLabel && <AppText bold>{label}</AppText>}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.options}>
        {options.map((option) => {
          const checked = option.value === selected;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked }}
              onPress={() => onSelect(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: checked ? theme.primarySoft : theme.surface,
                  borderColor: checked ? theme.primary : theme.border,
                },
              ]}>
              <AppText bold={checked} color={checked ? 'onPrimarySoft' : 'text'}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {error !== undefined && (
        <AppText role="alert" size="small" color="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    minHeight: TAP_SIZE,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
