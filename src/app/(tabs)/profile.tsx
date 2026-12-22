import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { DEMO_USER_ID } from '@/store/useAuthStore';
import type { Palette } from '@/theme/palettes';
import { useThemedStyles } from '@/theme/useTheme';
import { router } from 'expo-router';
import { radius, spacing, typography, weights } from '@/theme/token';

export default function Profile() {
    const { styles, colors } = useThemedStyles(createStyles);
    const { user, isSignedIn, signIn, signOut } = useAuth();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.sectionTitle}>Account</Text>

            {!isSignedIn && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Browsing as guest</Text>
                    <Text style={styles.caption}>
                        You can look around, but you need to sign in to like and comment.
                    </Text>
                    <Pressable
                        style={styles.primaryButton}
                        onPress={() => signIn(DEMO_USER_ID)}
                        accessibilityRole="button"
                    >
                        <Text style={styles.primaryButtonText}>Sign in as demo user</Text>
                    </Pressable>
                </View>
            )}

            {isSignedIn && !user && (
                <View style={styles.card}>
                    <ActivityIndicator color={colors.primary} />
                </View>
            )}

            {isSignedIn && user && (
                <View style={styles.card}>
                    <View style={styles.userRow}>
                        <Avatar name={user.displayName} color={user.avatarColor} size={56} />
                        <View style={styles.userInfo}>
                            <Text style={styles.cardTitle}>{user.displayName}</Text>
                            <Text style={styles.caption}>@{user.username}</Text>
                        </View>
                    </View>
                    <Text style={styles.bio}>{user.bio}</Text>

                    <View style={styles.statsRow}>
                        <Stat label="Picks" value={user.stats.picksMade} />
                        <Stat
                            label="Accuracy"
                            value={`${
                                user.stats.picksMade > 0
                                    ? Math.round((user.stats.picksCorrect / user.stats.picksMade) * 100)
                                    : 0
                            }%`}
                        />
                        <Stat label="Streak" value={user.stats.currentStreak} />
                        <Stat label="Points" value={user.stats.points} />
                    </View>

                    <Pressable
                        style={styles.primaryButton}
                        onPress={() => router.push('/stats')}
                        accessibilityRole="button"
                    >
                        <Text style={styles.primaryButtonText}>More Data</Text>
                    </Pressable>

                    <Pressable
                        style={styles.outlineButton}
                        onPress={signOut}
                        accessibilityRole="button"
                    >
                        <Text style={styles.outlineButtonText}>Sign out</Text>
                    </Pressable>
                </View>
            )}

            <Text style={styles.sectionTitle}>Appearance</Text>
            <Text style={styles.caption}>Choose how the app looks.</Text>
            <ThemeToggle />
        </ScrollView>
    );
}

function Stat({ label, value }: { label: string; value: string | number }) {
    const { styles } = useThemedStyles(createStyles);
    return (
        <View style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        container: {
            padding: spacing.xl,
            gap: spacing.md,
        },
        sectionTitle: {
            ...typography.title,
            color: colors.text,
        },
        card: {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.lg,
            gap: spacing.md,
        },
        cardTitle: {
            ...typography.subheading,
            color: colors.text,
        },
        caption: {
            ...typography.bodySmall,
            color: colors.textMuted,
        },
        bio: {
            ...typography.body,
            color: colors.text,
        },
        userRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
        },
        userInfo: {
            flex: 1,
        },
        statsRow: {
            flexDirection: 'row',
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
        },
        stat: {
            flex: 1,
            alignItems: 'center',
        },
        statValue: {
            ...typography.subheading,
            color: colors.text,
        },
        statLabel: {
            ...typography.caption,
            color: colors.textMuted,
        },
        primaryButton: {
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            alignItems: 'center',
        },
        primaryButtonText: {
            color: colors.onPrimary,
            ...typography.body,
            fontWeight: weights.semibold,
        },
        outlineButton: {
            borderWidth: 1,
            borderColor: colors.danger,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            alignItems: 'center',
        },
        outlineButtonText: {
            color: colors.danger,
            ...typography.body,
            fontWeight: weights.semibold,
        },
    });
