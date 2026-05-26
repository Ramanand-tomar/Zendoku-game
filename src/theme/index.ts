import React, { createContext, useContext, useMemo } from 'react';
import { Palette, palettes, ThemeId } from './palettes';
import { useSettingsStore } from '../store/settingsStore';

export type { Palette, ThemeId };
export { palettes };

const ThemeContext = createContext<Palette>(palettes.light);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeId = useSettingsStore((s) => s.themeId);
  const palette = useMemo(() => palettes[themeId] ?? palettes.light, [themeId]);
  return React.createElement(ThemeContext.Provider, { value: palette }, children);
}

export function useTheme(): Palette {
  return useContext(ThemeContext);
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
};

export const font = {
  sizeSm: 13,
  sizeMd: 15,
  sizeLg: 18,
  sizeXl: 22,
  sizeXxl: 28,
  sizeDisplay: 40,
};
