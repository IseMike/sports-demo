import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSignInPromptStore } from '../store/useSignInPromptStore';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';
import { radius, spacing, typography, weights } from '@/theme/token';

// Themed replacement for Alert.alert. Render it once, near the app root.
export const SignInPrompt = () => {
    const { styles, colors } = useThemedStyles(createStyles);
    const router = useRouter();
    const visible = useSignInPromptStore((s) => s.visible);
    const hide = useSignInPromptStore((s) => s.hide);

    return (
        <Modal
            animationType="fade"
            transparent
            statusBarTranslucent
            visible={visible}
            onRequestClose={hide}
        >
            <View style={styles.overlay}>
                {/* Tapping the dark area dismisses the prompt */}
                <Pressable style={StyleSheet.absoluteFill} onPress={hide} />
                <View style={styles.card}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="lock-closed" size={26} color={colors.primary} />
                    </View>
                    <Text style={styles.title}>Sign in required</Text>
                    <Text style={styles.message}>
                        Sign in to like and comment. You can keep browsing as a guest.
                    </Text>
                    <Pressable
                        style={styles.primaryButton}
                        onPress={() => {
                            hide();
                            router.push('/profile');
                        }}
                        accessibilityRole="button"
                    >
                        <Text style={styles.primaryText}>Go to Profile</Text>
                    </Pressable>
                    <Pressable style={styles.secondaryButton} onPress={hide} accessibilityRole="button">
                        <Text style={styles.secondaryText}>Not now</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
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
            maxWidth: 340,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xxl,
            alignItems: 'center',
            gap: spacing.md,
            elevation: isDark ? 0 : 8,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0 : 0.2,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
        },
        iconCircle: {
            width: 56,
            height: 56,
            borderRadius: radius.pill,
            backgroundColor: colors.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.xs,
        },
        title: {
            ...typography.heading,
            color: colors.text,
        },
        message: {
            ...typography.body,
            color: colors.textMuted,
            textAlign: 'center',
            marginBottom: spacing.sm,
        },
        primaryButton: {
            alignSelf: 'stretch',
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            alignItems: 'center',
        },
        primaryText: {
            color: colors.onPrimary,
            ...typography.body,
            fontWeight: weights.semibold,
        },
        secondaryButton: {
            alignSelf: 'stretch',
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            alignItems: 'center',
        },
        secondaryText: {
            color: colors.textMuted,
            ...typography.body,
            fontWeight: weights.semibold,
        },
    });
