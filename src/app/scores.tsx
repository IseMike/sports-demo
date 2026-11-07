import { StyleSheet, Text, View } from 'react-native';

import { games } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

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
            gap: 6,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            color: colors.text,
        },
        count: {
            color: colors.textMuted,
        },
    });
