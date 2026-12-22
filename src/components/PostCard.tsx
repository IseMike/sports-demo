import Ionicons from '@expo/vector-icons/Ionicons';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Pressable,
    Share,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import type { Post } from '../data';
import { useGame } from '../hooks/useGame';
import { useLikedPosts, useToggleLike } from '../hooks/useLikes';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { useUser } from '../hooks/useUser';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';
import { Avatar } from './Avatar';
import { CommentModal } from './CommentModal';
import { GameCard } from './GameCard';
import { radius, spacing, typography, weights } from '@/theme/token';

const PostCard = ({ post }: { post: Post }) => {
    const { styles, colors } = useThemedStyles(createStyles);
    const { data: author } = useUser(post.authorId);
    const { data: gameVersus } = useGame(post.gameId);
    const { data: likedIds } = useLikedPosts();
    const toggleLike = useToggleLike();
    const requireAuth = useRequireAuth();
    const [modalVisible, setModalVisible] = useState(false);

    const userName = author?.displayName ?? 'Unknown User';
    const liked = likedIds?.includes(post.id) ?? false;
    const closeModal = () => setModalVisible(false);

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                {author && <Avatar name={author.displayName} color={author.avatarColor} size={36} />}
                <Text style={styles.title}>{userName}</Text>
            </View>
            <Text style={styles.content}>{post.body}</Text>
            {gameVersus && (
                <GameCard gameVersus={gameVersus} />
            )}

            {/* Anyone can open the comments to read; CommentModal decides who can write */}
            <Modal
                animationType="slide"
                transparent={true}
                statusBarTranslucent
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    style={styles.overlay}
                    // 'padding' on both platforms: Android's own resize doesn't apply
                    // inside a Modal, so the sheet would stay put under the keyboard.
                    behavior="padding"
                >
                    {/* Tapping the dark area closes the modal */}
                    <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />
                    <View style={styles.sheet}>
                        <CommentModal post={post} onClose={closeModal} />
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <View style={styles.bar}>
                {/* Liking needs an account: guests get the sign-in prompt instead */}
                <Pressable
                    style={styles.barItem}
                    hitSlop={8}
                    onPress={() => requireAuth(() => toggleLike.mutate(post.id))}
                    accessibilityRole="button"
                    accessibilityLabel={liked ? 'Unlike' : 'Like'}
                >
                    {/* SimpleLineIcons has no filled thumb, so the like uses Ionicons' filled/outline pair */}
                    <Ionicons
                        name={liked ? 'thumbs-up' : 'thumbs-up-outline'}
                        size={24}
                        color={liked ? colors.primary : colors.textMuted}
                    />
                    <Text style={[styles.count, liked && styles.countLiked]}>{post.likes}</Text>
                </Pressable>
                <Pressable
                    style={styles.barItem}
                    hitSlop={8}
                    onPress={() => setModalVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Comments"
                >
                    <SimpleLineIcons name="speech" size={24} color={colors.textMuted} />
                    <Text style={styles.count}>{post.commentCount}</Text>
                </Pressable>
                <Pressable
                    hitSlop={8}
                    onPress={() => Share.share({ message: `${userName}: ${post.body}` }).catch(() => {})}
                    accessibilityRole="button"
                    accessibilityLabel="Share"
                >
                    <SimpleLineIcons name="share" size={24} color={colors.textMuted} />
                </Pressable>
            </View>
        </View>
    );
};


const createStyles = (colors: Palette, isDark: boolean) =>
    StyleSheet.create({
        card: {
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.xl,
            marginVertical: spacing.xl,
            marginHorizontal: spacing.xs,
            borderWidth: 1,
            borderColor: colors.border,
            // Shadows disappear on dark backgrounds, so dark mode relies on the
            // lighter surface and the border for separation instead.
            elevation: isDark ? 0 : 4,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0 : 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            marginBottom: spacing.xs,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingBottom: spacing.sm,
        },
        title: {
            ...typography.subheading,
            color: colors.text,
        },
        content: {
            ...typography.body,
            marginTop: spacing.md,
            color: colors.text,
        },
        bar: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: spacing.md,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.sm,
            padding: spacing.md,
        },
        barItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
        },
        count: {
            color: colors.textMuted,
        },
        countLiked: {
            color: colors.primary,
            fontWeight: weights.semibold,
        },
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.overlay,
        },
        sheet: {
            width: '90%',
            maxHeight: '80%',
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            overflow: 'hidden',
        },
    });

export { PostCard };
