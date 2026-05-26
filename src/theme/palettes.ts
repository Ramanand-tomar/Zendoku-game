export type ThemeId = 'light' | 'dark' | 'calmBlue' | 'warmBeige';

export interface Palette {
  id: ThemeId;
  name: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  gridLine: string;
  gridLineBold: string;
  cellSelected: string;
  cellHighlight: string;
  cellError: string;
  cellGiven: string;
  numberInput: string;
  success: string;
  shadow: string;
}

export const palettes: Record<ThemeId, Palette> = {
  light: {
    id: 'light',
    name: 'Light',
    bg: '#F7F8FA',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF1F6',
    text: '#1B2330',
    textMuted: '#6B7385',
    accent: '#4F6BFF',
    accentSoft: '#E4EAFE',
    gridLine: '#D4D8E0',
    gridLineBold: '#1B2330',
    cellSelected: '#CFD9FF',
    cellHighlight: '#E4EAFE',
    cellError: '#FFE0E0',
    cellGiven: '#1B2330',
    numberInput: '#4F6BFF',
    success: '#22B07D',
    shadow: '#0B0F1A',
  },
  dark: {
    id: 'dark',
    name: 'Dark',
    bg: '#0E1117',
    surface: '#161B22',
    surfaceAlt: '#1F2630',
    text: '#E6E9EF',
    textMuted: '#9AA3B2',
    accent: '#7C8CFF',
    accentSoft: '#23304D',
    gridLine: '#2A313C',
    gridLineBold: '#E6E9EF',
    cellSelected: '#2D3A66',
    cellHighlight: '#23304D',
    cellError: '#4A1F23',
    cellGiven: '#E6E9EF',
    numberInput: '#7C8CFF',
    success: '#3DD598',
    shadow: '#000000',
  },
  calmBlue: {
    id: 'calmBlue',
    name: 'Calm Blue',
    bg: '#EAF2FA',
    surface: '#FFFFFF',
    surfaceAlt: '#D8E6F4',
    text: '#102A43',
    textMuted: '#486581',
    accent: '#2F80ED',
    accentSoft: '#CFE3F8',
    gridLine: '#B7CCE0',
    gridLineBold: '#102A43',
    cellSelected: '#A9CCF0',
    cellHighlight: '#CFE3F8',
    cellError: '#F8D7DA',
    cellGiven: '#102A43',
    numberInput: '#2F80ED',
    success: '#27AE60',
    shadow: '#102A43',
  },
  warmBeige: {
    id: 'warmBeige',
    name: 'Warm Beige',
    bg: '#FAF5EC',
    surface: '#FFFCF5',
    surfaceAlt: '#F0E6D2',
    text: '#3D2E1F',
    textMuted: '#8A7560',
    accent: '#C97B3C',
    accentSoft: '#F4E2CC',
    gridLine: '#D9C7AA',
    gridLineBold: '#3D2E1F',
    cellSelected: '#EBCFA4',
    cellHighlight: '#F4E2CC',
    cellError: '#F2D2C9',
    cellGiven: '#3D2E1F',
    numberInput: '#C97B3C',
    success: '#7A9B5A',
    shadow: '#3D2E1F',
  },
};
