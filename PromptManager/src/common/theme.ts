import tinycolor from 'tinycolor2';
import cssVariables from '../styles.css';

export type ThemeSpec = {
  primary: string;
  secondary: string;
  accent: string;
  dark?: boolean;
};

interface CSSVariablesv {
  '--primary-color': string;
  '--primary-foreground': string;
  '--primary-gradient': string;
  '--secondary-color': string;
  '--secondary-foreground': string;
  '--secondary-gradient': string;
  '--accent-color': string;
  '--accent-foreground': string;
  '--accent-gradient': string;
}

/*
styles.css example:

:root {
  --color-primary: #5683d1;
  --color-primary-opacity: rgba(86, 131, 209, 0.5);
  --color-primary-foreground: #dddddd;
  --color-primary-transition-color: #4468f7;
...

@param cssVariables is the stles.css file import
*/

export const getThemeFromCSS = (): ThemeSpec => {
  const root = getComputedStyle(document.documentElement);

  return {
    primary: root.getPropertyValue('--color-primary').trim() || '#00f',
    secondary: root.getPropertyValue('--color-secondary').trim() || '#00f',
    accent: root.getPropertyValue('--color-accent').trim() || '#00f',
    dark: false,
  };
};

export const defaultTheme = getThemeFromCSS();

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
