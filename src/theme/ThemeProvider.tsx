import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useAppearance } from '@/store/useAppearance';
import { colors, effects, fonts, radius, space, typography, type Colors, type Scheme } from './tokens';

type Theme = {
  scheme: Scheme;
  isDark: boolean;
  colors: Colors;
  type: typeof typography;
  space: typeof space;
  radius: typeof radius;
  fonts: typeof fonts;
  effects: typeof effects;
};

const build = (scheme: Scheme): Theme => ({
  scheme,
  isDark: scheme === 'dark',
  colors: colors[scheme],
  type: typography,
  space,
  radius,
  fonts,
  effects,
});

const themes: Record<Scheme, Theme> = { light: build('light'), dark: build('dark') };

const ThemeContext = createContext<Theme | null>(null);

/**
 * Provides the active Color mode to everything below it.
 *
 * Without `scheme`, follows Profile › Appearance (Auto / Light / Dark, `useAppearance`).
 * With `scheme`, forces that mode for the subtree, the same way a Figma layer can have an
 * explicit Color mode: e.g. a Dark-only preview (Apple Watch) wraps itself in `<ThemeProvider scheme="dark">`.
 */
export function ThemeProvider({ scheme, palette, children }: { scheme?: Scheme; palette?: Colors; children: ReactNode }) {
  const system = useColorScheme();
  const appearance = useAppearance((s) => s.appearance);
  const resolved: Scheme = scheme ?? (appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance);
  // `palette` swaps in a whole set of colors on top of the mode.
  const value = useMemo(() => (palette ? { ...themes[resolved], colors: palette } : themes[resolved]), [resolved, palette]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside <ThemeProvider>');
  return theme;
}

export type { Theme };
