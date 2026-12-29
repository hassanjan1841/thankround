import { Text, type TextProps } from 'react-native';

import { fontSize, useTheme, type Theme } from '@/theme/theme';

type Props = TextProps & {
  size?: keyof typeof fontSize;
  color?: keyof Theme;
  bold?: boolean;
};

export function AppText({ size = 'body', color = 'text', bold = false, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: fontSize[size],
          lineHeight: Math.round(fontSize[size] * 1.4),
          color: theme[color],
          fontWeight: bold ? '700' : '400',
        },
        style,
      ]}
    />
  );
}
