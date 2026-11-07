import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useThemeStore } from '../store/useThemeStore';
import { darkPalette, lightPalette, type Palette } from './palettes';

export function useTheme() {
    const scheme = useColorScheme();
    const mode = useThemeStore((s) => s.mode);
    const setMode = useThemeStore((s) => s.setMode);

    const isDark = scheme === 'dark';
    return { colors: isDark ? darkPalette : lightPalette, isDark, mode, setMode };
}

// Build a component's StyleSheet from the active palette.
// Pass a factory defined OUTSIDE the component so it stays stable:
//   const createStyles = (colors: Palette, isDark: boolean) => StyleSheet.create({...});
//   const { styles, colors } = useThemedStyles(createStyles);
export function useThemedStyles<T>(factory: (colors: Palette, isDark: boolean) => T) {
    const { colors, isDark } = useTheme();
    const styles = useMemo(() => factory(colors, isDark), [factory, colors, isDark]);
    return { styles, colors, isDark };
}
