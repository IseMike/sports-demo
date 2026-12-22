import { StyleSheet, Text, View } from 'react-native';

import { games } from '@/data';
import type { Palette } from '@/theme/palettes';
import { useThemedStyles } from '@/theme/useTheme';
import { spacing, typography } from '@/theme/token';

export default function Index() {
    const { styles } = useThemedStyles(createStyles);
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Scores</Text>
            <Text style={styles.count}>
                {games.length} games
            </Text>
        </View>
    );
}

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        container: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
        },
        title: {
            ...typography.title,
            color: colors.text,
        },
        count: {
            color: colors.textMuted,
        },
    });
