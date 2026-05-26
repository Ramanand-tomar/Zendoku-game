import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { font, useTheme } from '../../theme';

type Variant = 'body' | 'muted' | 'title' | 'display' | 'caption';

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  weight?: TextStyle['fontWeight'];
}

const variantStyle: Record<Variant, TextStyle> = {
  body: { fontSize: font.sizeMd },
  muted: { fontSize: font.sizeSm },
  title: { fontSize: font.sizeXl, fontWeight: '700' },
  display: { fontSize: font.sizeDisplay, fontWeight: '800' },
  caption: { fontSize: font.sizeSm, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
};

export function ThemedText({ variant = 'body', color, weight, style, ...rest }: Props) {
  const theme = useTheme();
  const baseColor = variant === 'muted' || variant === 'caption' ? theme.textMuted : theme.text;
  return (
    <Text
      {...rest}
      style={[
        variantStyle[variant],
        { color: color ?? baseColor },
        weight ? { fontWeight: weight } : null,
        style,
      ]}
    />
  );
}
