import {DefaultTheme, DarkTheme} from '@react-navigation/native';

export const tokens = {
  brand: '#65A1CC',
  accentLight: '#E5976B',
  accentDark: '#E5C26B',
  dangerLight: '#FF5A5F',
  dangerDark: '#FF7A85',

  lightBg: '#EEF2F7',
  lightCard: '#F6F8FB',
  lightText: '#0F1E2E',
  lightBorder: '#D6DFEA',

  darkBg: '#0F1720',
  darkCard: '#111827',
  darkText: '#E5E7EB',
  darkBorder: '#243447',
};

export const makeTheme = (isDark) => {
  let base = DefaultTheme;
  if (isDark) 
  {
    base = DarkTheme;
  }

  let background = tokens.lightBg;
  let card = tokens.lightCard;
  let text = tokens.lightText;
  let border = tokens.lightBorder;
  let notification = tokens.dangerLight;
  let accent = tokens.accentLight;

  if (isDark) 
    {
    background = tokens.darkBg;
    card = tokens.darkCard;
    text = tokens.darkText;
    border = tokens.darkBorder;
    notification = tokens.dangerDark;
    accent = tokens.accentDark;
  }

  return {
    ...base,
    dark: isDark,
    colors: 
    {
      ...base.colors,
      primary: tokens.brand,
      background,
      card,
      text,
      border,
      notification,
      accent,
    },
  };
};
