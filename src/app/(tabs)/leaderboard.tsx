import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { UserStatsModal } from '@/components/UserStatsModal';
import type { User } from '@/data';
import { useUsers } from '@/hooks/useUser';
import type { Palette } from '@/theme/palettes';
import { useThemedStyles } from '@/theme/useTheme';
import { radius, spacing, typography, weights } from '@/theme/token';

const accuracyOf = (user: User) =>
    user.stats.picksMade > 0 ? user.stats.picksCorrect / user.stats.picksMade : 0;

// Accuracy from 6 picks is meaningless (1 for 1 = 100%), so it needs a minimum
const MIN_PICKS_FOR_ACCURACY = 20;

// Each tab is one entry: how to get the number, and how to show it.
// Add a new tab by adding a line here.
const SORTS = {
    points: {
        label: 'Points',
        getValue: (u: User) => u.stats.points,
        format: (u: User) => `${u.stats.points.toLocaleString()} pts`,
    },
    accuracy: {
        label: 'Accuracy',
        getValue: accuracyOf,
        format: (u: User) => `${Math.round(accuracyOf(u) * 100)}%`,
        include: (u: User) => u.stats.picksMade >= MIN_PICKS_FOR_ACCURACY,
    },
    streak: {
        label: 'Streak',
        getValue: (u: User) => u.stats.currentStreak,
        format: (u: User) => `${u.stats.currentStreak} 🔥`,
    },
    correct: {
        label: 'Correct',
        getValue: (u: User) => u.stats.picksCorrect,
        format: (u: User) => `${u.stats.picksCorrect} correct`,
    },
};

type SortKey = keyof typeof SORTS;
const SORT_KEYS = Object.keys(SORTS) as SortKey[];

export default function Leaderboard() {
    const { styles, colors } = useThemedStyles(createStyles);
    const { data: users, isPending, isError, refetch } = useUsers();
    const [sortKey, setSortKey] = useState<SortKey>('points');
    const [selected, setSelected] = useState<User | null>(null);
    const listRef = useRef<FlatList<User>>(null);

    if (isPending) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (isError) {
        return (
            <View style={styles.center}>
                <Text style={styles.name}>Couldn't load the leaderboard.</Text>
                <Pressable onPress={() => refetch()}>
                    <Text style={styles.value}>Try again</Text>
                </Pressable>
            </View>
        );
    }

    const sort = SORTS[sortKey];
    const eligible = 'include' in sort ? users.filter(sort.include) : users;
    // Highest first; ties are broken by points so the order is stable
    const ranked = [...eligible].sort(
        (a, b) => sort.getValue(b) - sort.getValue(a) || b.stats.points - a.stats.points,
    );
    const selectedRank = selected ? ranked.findIndex((u) => u.id === selected.id) + 1 : 0;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Leaderboard</Text>

            <View style={styles.tabs}>
                {SORT_KEYS.map((key) => {
                    const active = key === sortKey;
                    return (
                        <Pressable
                            key={key}
                            style={[styles.tab, active && styles.tabActive]}
                            onPress={() => {
                                setSortKey(key);
                                listRef.current?.scrollToOffset({ offset: 0, animated: false });
                            }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                        >
                            <Text style={[styles.tabText, active && styles.tabTextActive]}>
                                {SORTS[key].label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
            {sortKey === 'accuracy' && (
                <Text style={styles.note}>Minimum {MIN_PICKS_FOR_ACCURACY} picks to qualify</Text>
            )}

            <FlatList
                ref={listRef}
                data={ranked}
                keyExtractor={(user) => user.id}
                renderItem={({ item, index }) => (
                    <Pressable style={styles.row} onPress={() => setSelected(item)}>
                        <Text style={[styles.rank, index < 3 && styles.rankTop]}>{index + 1}</Text>
                        <Text style={styles.name} numberOfLines={1}>
                            {item.displayName}
                        </Text>
                        <Text style={styles.value}>{sort.format(item)}</Text>
                    </Pressable>
                )}
            />
            <UserStatsModal
                user={selected}
                rank={selectedRank}
                rankLabel={`${sort.label} rank`}
                onClose={() => setSelected(null)}
            />
        </View>
    );
}

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingTop: spacing.xl,
            paddingHorizontal: spacing.lg,
        },
        center: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.md,
        },
        tabs: {
            flexDirection: 'row',
            gap: spacing.sm,
            marginBottom: spacing.md,
        },
        tab: {
            flex: 1,
            alignItems: 'center',
            paddingVertical: spacing.sm,
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
        },
        tabActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        tabText: {
            ...typography.label,
            color: colors.textMuted,
        },
        tabTextActive: {
            color: colors.onPrimary,
        },
        note: {
            ...typography.caption,
            color: colors.textMuted,
            marginBottom: spacing.sm,
        },
        title: {
            ...typography.title,
            marginBottom: spacing.md,
            color: colors.text,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            marginBottom: spacing.sm,
        },
        rank: {
            width: 28,
            ...typography.body,
            fontWeight: weights.bold,
            color: colors.textMuted,
        },
        rankTop: {
            color: colors.accent,
        },
        name: {
            flex: 1,
            ...typography.body,
            color: colors.text,
        },
        value: {
            ...typography.bodySmall,
            fontWeight: weights.semibold,
            color: colors.textMuted,
        },
    });
