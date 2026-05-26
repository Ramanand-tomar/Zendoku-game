import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing, useTheme } from '../../theme';
import { haptics } from '../../services/haptics/haptics';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  accent?: string;
  accessibilityLabel?: string;
}

export function Card({ children, onPress, style, accent, accessibilityLabel }: Props) {
  const theme = useTheme();
  const Container = onPress ? Pressable : View;
  return (
    <Container
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      onPress={
        onPress
          ? () => {
              haptics.select();
              onPress();
            }
          : undefined
      }
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: accent ?? theme.surfaceAlt,
          shadowColor: theme.shadow,
        },
        style,
      ]}
    >
      {children}
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
});
