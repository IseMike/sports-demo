import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ThemeMode } from '../store/useThemeStore';
import type { Palette } from '../theme/palettes';
import { useTheme, useThemedStyles } from '../theme/useTheme';
import { radius, spacing, typography, weights } from '@/theme/token';

const OPTIONS: {
    mode: ThemeMode;
    label: string;
    icon: ComponentProps<typeof Ionicons>['name'];
}[] = [
    { mode: 'system', label: 'System', icon: 'phone-portrait-outline' },
    { mode: 'light', label: 'Light', icon: 'sunny-outline' },
    { mode: 'dark', label: 'Dark', icon: 'moon-outline' },
];

const ThemeToggle = () => {
    const { styles, colors } = useThemedStyles(createStyles);
    const { mode, setMode } = useTheme();

    return (
        <View style={styles.track}>
            {OPTIONS.map((option) => {
                const active = option.mode === mode;
                return (
                    <Pressable
                        key={option.mode}
                        style={[styles.segment, active && styles.segmentActive]}
                        onPress={() => setMode(option.mode)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                    >
                        <Ionicons
                            name={option.icon}
                            size={18}
                            color={active ? colors.onPrimary : colors.textMuted}
                        />
                        <Text style={[styles.label, active && styles.labelActive]}>
                            {option.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
};

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        track: {
            flexDirection: 'row',
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xs,
        },
        segment: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
            paddingVertical: spacing.md,
            borderRadius: radius.sm,
        },
        segmentActive: {
            backgroundColor: colors.primary,
        },
        label: {
            ...typography.bodySmall,
            fontWeight: weights.semibold,
            color: colors.textMuted,
        },
        labelActive: {
            color: colors.onPrimary,
        },
    });

export { ThemeToggle };
