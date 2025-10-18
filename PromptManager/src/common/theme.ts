import tinycolor from 'tinycolor2';

export type ThemeSpec = {
  primary: string;
  secondary: string;
  accent: string;
  dark?: boolean;
};

export const defaultTheme: ThemeSpec = {
  primary: '#0057ff',
  secondary: '#ffb703',
  accent: '#06d6a0',
  dark: false
};

// pick readable text color against background using luminance
export function readableTextColor(bgHex: string): string {
  const c = tinycolor(bgHex);
  // if near middle luminance, prefer black for light backgrounds, white for dark
  return c.isLight() ? '#000000' : '#ffffff';
}

export function themeToCssVars(theme: ThemeSpec) {
  const fg = readableTextColor(theme.primary);
  const bg = theme.dark ? '#0f1720' : '#ffffff';
  const text = theme.dark ? '#e6eef8' : '#111827';
  return {
    '--color-primary': theme.primary,
    '--color-primary-foreground': fg,
    '--color-secondary': theme.secondary,
    '--color-accent': theme.accent,
    '--bg': bg,
    '--text': text,
    '--surface': theme.dark ? '#0b1220' : '#f5f7fb'
  } as Record<string, string>;
}
