import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../components/Avatar';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { DEMO_USER_ID } from '../store/useAuthStore';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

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
            padding: 20,
            gap: 12,
        },
        sectionTitle: {
            fontSize: 24,
            fontWeight: '700',
            color: colors.text,
        },
        card: {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 14,
            padding: 16,
            gap: 12,
        },
        cardTitle: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        caption: {
            fontSize: 14,
            color: colors.textMuted,
        },
        bio: {
            fontSize: 15,
            color: colors.text,
        },
        userRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        userInfo: {
            flex: 1,
        },
        statsRow: {
            flexDirection: 'row',
            backgroundColor: colors.surfaceAlt,
            borderRadius: 10,
            paddingVertical: 12,
        },
        stat: {
            flex: 1,
            alignItems: 'center',
        },
        statValue: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        statLabel: {
            fontSize: 12,
            color: colors.textMuted,
        },
        primaryButton: {
            backgroundColor: colors.primary,
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: 'center',
        },
        primaryButtonText: {
            color: colors.onPrimary,
            fontWeight: '600',
            fontSize: 16,
        },
        outlineButton: {
            borderWidth: 1,
            borderColor: colors.danger,
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: 'center',
        },
        outlineButtonText: {
            color: colors.danger,
            fontWeight: '600',
            fontSize: 16,
        },
    });
