import { FlatList, StyleSheet, Text, View } from 'react-native';

import { users } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

export default function Leaderboard() {
    const { styles } = useThemedStyles(createStyles);
    const ranked = [...users].sort((a, b) => b.stats.points - a.stats.points);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Leaderboard</Text>
            <FlatList
                data={ranked}
                keyExtractor={(user) => user.id}
                renderItem={({ item, index }) => (
                    <View style={styles.row}>
                        <Text style={[styles.rank, index < 3 && styles.rankTop]}>{index + 1}</Text>
                        <Text style={styles.name} numberOfLines={1}>
                            {item.displayName}
                        </Text>
                        <Text style={styles.points}>{item.stats.points} pts</Text>
                    </View>
                )}
            />
        </View>
    );
}

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingTop: 20,
            paddingHorizontal: 16,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            marginBottom: 12,
            color: colors.text,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 14,
            marginBottom: 8,
        },
        rank: {
            width: 28,
            fontSize: 16,
            fontWeight: '700',
            color: colors.textMuted,
        },
        rankTop: {
            color: colors.accent,
        },
        name: {
            flex: 1,
            fontSize: 16,
            color: colors.text,
        },
        points: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.textMuted,
        },
    });
