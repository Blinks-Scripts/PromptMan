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
  --color-main-bg-base: #003859e3;
  --color-primary: #5683d1;
  --color-primary-opacity: rgba(86, 131, 209, 0.5);
  --color-primary-foreground: #dddddd;
  --color-primary-transition-color: #4468f7;
  --color-primary-gradient: linear-gradient(90deg, var(--color-primary), var(--color-primary-transition-color));
  --color-secondary: #4aaaf4;
  --color-secondary-opacity: rgba(73, 185, 149, 0.5);
  --color-secondary-foreground: #ffffff;
  --color-secondary-transition-color: #7f95c0;
  --color-secondary-gradient: linear-gradient(90deg, var(--color-secondary), var(--color-secondary-transition-color));
  --color-accent: #60d5b0;
  --color-accent-pop: #89f9e8;
  --color-accent-opacity: rgba(224, 140, 56, 0.5);
  --color-accent-foreground: #ffffff;
  --color-accent-transition-color: #368f95;
  --color-button-border-gradient: linear-gradient(90deg, var(--color-primary), var(--color-accent))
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
  const opacityAlpha = 0.5;
  const gradientSpin = -15;
  const bgDarken = 30;
  const bgSpin = 10;

  // base colors
  const primary   = theme.primary;
  const secondary = theme.secondary;
  const accent    = theme.accent;

  // opacity
  const primaryOpacity    = tinycolor(primary).setAlpha(opacityAlpha).toHexString();
  const secondaryOpacity  = tinycolor(secondary).setAlpha(opacityAlpha).toHexString();
  const accentOpacity     = tinycolor(accent).setAlpha(opacityAlpha).toHexString();

  // transition-color
  const primaryTransition   = tinycolor(primary).spin(gradientSpin).toHexString();
  const secondaryTransition = tinycolor(secondary).spin(gradientSpin).toHexString();
  const accentTransition    = tinycolor(accent).spin(gradientSpin).toHexString();

  // gradients
  const primaryGradient   = `linear-gradient(90deg, ${primary}, ${primaryTransition})`;
  const secondaryGradient = `linear-gradient(90deg, ${secondary}, ${secondaryTransition})`;
  const accentGradient    = `linear-gradient(90deg, ${accent}, ${accentTransition})`;

  // other
  const buttonBorderGradient = `linear-gradient(90deg, ${primary}, ${accent})`;
  const mainBgBase = tinycolor(primary).spin(bgSpin).darken(bgDarken).toHexString();


  // foreground
  const fgp = readableTextColor(theme.primary);
  const fgs = readableTextColor(theme.secondary);
  const fga = readableTextColor(theme.accent);

  // gradient-to
  const pg = tinycolor(theme.primary).spin(-15).toHexString();
  const sg = tinycolor(theme.secondary).spin(-15).toHexString();
  const ag = tinycolor(theme.accent).spin(-15).toHexString();

  // background
  const darkBg = tinycolor(theme.primary).spin(15).toHexString();
  const lightBg = tinycolor(theme.secondary).spin(15).toHexString();

  const bg = theme.dark ? darkBg : lightBg;
  const text = theme.dark ? '#e6eef8' : '#111827';
  return {
    '--color-primary': primary,
    '--color-primary-foreground': fgp,
    '--color-primary-opacity': primaryOpacity,
    '--color-primary-transition-color': primaryTransition,
    '--color-primary-gradient': primaryGradient,
    '--color-secondary-color': secondary,
    '--color-secondary-foreground': fgs,
    '--color-secondary-opacity': secondaryOpacity,
    '--color-secondary-gradient': secondaryGradient,
    '--color-secondary-gradient-to': secondaryTransition,
    '--color-accent-color': accent,
    '--color-accent-foreground': fga,
    '--color-accent-opacity': accentOpacity,
    '--color-accent-gradient': accentGradient,
    '--color-accent-gradient-to': accentTransition,
    '--color-button-border-gradient': buttonBorderGradient,
    '--color-main-bg-base': mainBgBase,
    '--bg': bg,
    '--text': text,
    "--color-button-border-gradient-foreground": fgp,
    "--color-button-border-gradient-hover": `linear-gradient(90deg, ${primaryOpacity}, ${accentOpacity})`,
    "--color-button": primaryGradient,
    "--color-button-foreground": fgp,
    "--color-button-hover": secondaryOpacity,
    "--color-button-hover-foreground": fgs,
    "--color-button-selected": secondaryGradient,
    "--color-button-selected-foreground": fgs,
    "--color-feature-gradient": `linear-gradient(135deg, ${mainBgBase}, transparent)`,
    "--color-feature-border": accent,
    "--color-feature-inset-shadow": `linear-gradient(90deg, ${accent}, ${accentTransition})`,
  } as Record<string, string>;
}
