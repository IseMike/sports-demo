import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { User } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';
import { Avatar } from './Avatar';
import { radius, spacing, typography, weights } from '@/theme/token';

interface Props {
    user: User | null; // null = closed
    rank: number;
    rankLabel?: string; // e.g. "Streak rank"
    onClose: () => void;
}

// Popup with one user's profile and pick stats. Open it by passing a user.
export const UserStatsModal = ({ user, rank, rankLabel = 'Rank', onClose }: Props) => {
    const { styles, colors } = useThemedStyles(createStyles);

    return (
        <Modal
            animationType="fade"
            transparent
            statusBarTranslucent
            visible={user !== null}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
                {user && (
                    <View style={styles.card}>
                        <Pressable style={styles.close} onPress={onClose} hitSlop={10} accessibilityLabel="Close">
                            <Ionicons name="close" size={22} color={colors.textMuted} />
                        </Pressable>

                        <Avatar name={user.displayName} color={user.avatarColor} size={72} />
                        <View style={styles.nameRow}>
                            <Text style={styles.name}>{user.displayName}</Text>
                            {user.verified && (
                                <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                            )}
                        </View>
                        <Text style={styles.caption}>
                            @{user.username} · {user.location}
                        </Text>
                        <View style={styles.rankChip}>
                            <Text style={styles.rankText}>{rankLabel} #{rank}</Text>
                        </View>
                        <Text style={styles.bio}>{user.bio}</Text>

                        <View style={styles.grid}>
                            <Stat label="Points" value={user.stats.points.toLocaleString()} />
                            <Stat label="Accuracy" value={`${accuracy(user)}%`} />
                            <Stat label="Picks" value={user.stats.picksMade} />
                            <Stat label="Correct" value={user.stats.picksCorrect} />
                            <Stat label="Streak" value={user.stats.currentStreak} />
                            <Stat label="Best streak" value={user.stats.bestStreak} />
                            <Stat label="Followers" value={user.followers} />
                            <Stat label="Following" value={user.following} />
                        </View>
                    </View>
                )}
            </View>
        </Modal>
    );
};

const accuracy = (user: User) =>
    user.stats.picksMade > 0
        ? Math.round((user.stats.picksCorrect / user.stats.picksMade) * 100)
        : 0;

const Stat = ({ label, value }: { label: string; value: string | number }) => {
    const { styles } = useThemedStyles(createStyles);
    return (
        <View style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
};

const createStyles = (colors: Palette, isDark: boolean) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.overlay,
            padding: spacing.xxl,
        },
        card: {
            width: '100%',
            maxWidth: 360,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xxl,
            alignItems: 'center',
            gap: spacing.sm,
            elevation: isDark ? 0 : 8,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0 : 0.2,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
        },
        close: {
            position: 'absolute',
            top: spacing.lg,
            right: spacing.lg,
        },
        nameRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            marginTop: spacing.sm,
        },
        name: {
            ...typography.heading,
            color: colors.text,
        },
        caption: {
            ...typography.bodySmall,
            color: colors.textMuted,
        },
        rankChip: {
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.pill,
            paddingVertical: spacing.xs,
            paddingHorizontal: spacing.md,
            marginVertical: spacing.xs,
        },
        rankText: {
            color: colors.accent,
            ...typography.label,
            fontWeight: weights.bold,
        },
        bio: {
            ...typography.bodySmall,
            color: colors.text,
            textAlign: 'center',
            marginBottom: spacing.sm,
        },
        grid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignSelf: 'stretch',
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            paddingVertical: spacing.sm,
        },
        stat: {
            width: '25%',
            alignItems: 'center',
            paddingVertical: spacing.sm,
        },
        statValue: {
            ...typography.body,
            fontWeight: weights.bold,
            color: colors.text,
        },
        statLabel: {
            ...typography.caption,
            color: colors.textMuted,
            textAlign: 'center',
        },
    });
