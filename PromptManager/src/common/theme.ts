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
  return c.isLight() ? '#111111' : '#eeeeee';
}

export function themeToCssVars(theme: ThemeSpec) {
  // foreground
  const fgp = readableTextColor(theme.primary);
  const fgs = readableTextColor(theme.secondary);
  const fga = readableTextColor(theme.accent);

  // gradient-to
  const pg = tinycolor(theme.primary).spin(-15).toHexString();
  const sg = tinycolor(theme.secondary).spin(-15).toHexString();
  const ag = tinycolor(theme.accent).spin(-15).toHexString();

  // background

  const bg = theme.dark ? '#0f1720' : '#eeeeee';
  const text = theme.dark ? '#e6eef8' : '#111827';
  return {
    '--color-primary': theme.primary,
    '--color-primary-foreground': fgp,
    '--color-primary-transition-color': pg,

    '--color-secondary': theme.secondary,
    '--color-secondary-foreground': fgs,
    '--color-secondary-transition-color': sg,

    '--color-accent': theme.accent,
    '--color-accent-foreground': fga,
    '--color-accent-transition-color': ag,

    '--bg': bg,
    '--text': text,
    '--surface': theme.dark ? '#0b1220' : '#f5f7fb'
  } as Record<string, string>;
}
