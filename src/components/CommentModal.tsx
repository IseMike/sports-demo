import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import type { Comment, Post } from '../data';
import { useAuth } from '../hooks/useAuth';
import { useAddComment, useComments } from '../hooks/useComments';
import { useUser } from '../hooks/useUser';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';
import { Avatar } from './Avatar';
import { radius, spacing, typography, weights } from '@/theme/token';

const CommentModal = ({ post, onClose }: { post: Post; onClose: () => void }) => {
    const { styles, colors } = useThemedStyles(createStyles);
    const router = useRouter();
    const { isSignedIn } = useAuth();
    const { data: comments, isPending, isError, refetch } = useComments(post.id);
    const addComment = useAddComment();

    const [text, setText] = useState('');
    const [replyTo, setReplyTo] = useState<Comment | null>(null);
    const { data: replyAuthor } = useUser(replyTo?.authorId);

    // Threads are one level deep: top-level comments, each with its replies
    const topLevel = (comments ?? []).filter((c) => c.parentId === null);
    const repliesByParent = new Map<string, Comment[]>();
    for (const comment of comments ?? []) {
        if (comment.parentId !== null) {
            repliesByParent.set(comment.parentId, [
                ...(repliesByParent.get(comment.parentId) ?? []),
                comment,
            ]);
        }
    }

    const canSend = text.trim().length > 0 && !addComment.isPending;
    const send = () => {
        if (!canSend) {
            return;
        }
        addComment.mutate(
            { postId: post.id, body: text, parentId: replyTo?.id ?? null },
            {
                onSuccess: () => {
                    setText('');
                    setReplyTo(null);
                },
            },
        );
    };

    return (
        <View style={styles.card}>
            {isPending && <ActivityIndicator style={styles.loading} color={colors.primary} />}

            {isError && (
                <View style={styles.loading}>
                    <Text style={styles.message}>Couldn't load comments.</Text>
                    <Pressable onPress={() => refetch()}>
                        <Text style={styles.link}>Try again</Text>
                    </Pressable>
                </View>
            )}

            {comments && (
                <FlatList
                    data={topLevel}
                    keyExtractor={(comment) => comment.id}
                    ListEmptyComponent={<Text style={styles.message}>No comments yet.</Text>}
                    renderItem={({ item: comment }) => (
                        <View style={styles.thread}>
                            <CommentRow
                                comment={comment}
                                onReply={isSignedIn ? () => setReplyTo(comment) : undefined}
                            />
                            {(repliesByParent.get(comment.id) ?? []).map((reply) => (
                                <View key={reply.id} style={styles.reply}>
                                    <CommentRow
                                        comment={reply}
                                        onReply={isSignedIn ? () => setReplyTo(reply) : undefined}
                                    />
                                </View>
                            ))}
                        </View>
                    )}
                />
            )}

            {isSignedIn ? (
                <View style={styles.composer}>
                    {replyTo && (
                        <View style={styles.replyChip}>
                            <Text style={styles.replyChipText} numberOfLines={1}>
                                Replying to {replyAuthor?.displayName ?? '...'}
                            </Text>
                            <Pressable onPress={() => setReplyTo(null)} hitSlop={8}>
                                <Text style={styles.replyChipText}>✕</Text>
                            </Pressable>
                        </View>
                    )}
                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.input}
                            value={text}
                            onChangeText={setText}
                            placeholder="Add a comment..."
                            placeholderTextColor={colors.textMuted}
                            returnKeyType="send"
                            onSubmitEditing={send}
                        />
                        <Pressable
                            style={[styles.sendButton, !canSend && styles.sendDisabled]}
                            onPress={send}
                            disabled={!canSend}
                            accessibilityRole="button"
                        >
                            {addComment.isPending ? (
                                <ActivityIndicator size="small" color={colors.onPrimary} />
                            ) : (
                                <Text style={styles.sendText}>Send</Text>
                            )}
                        </Pressable>
                    </View>
                    {addComment.isError && (
                        <Text style={styles.errorText}>Couldn't post your comment. Try again.</Text>
                    )}
                </View>
            ) : (
                <View style={styles.guestBanner}>
                    <Text style={styles.message}>Sign in to join the conversation.</Text>
                    <Pressable
                        style={styles.sendButton}
                        onPress={() => {
                            onClose();
                            router.push('/profile');
                        }}
                        accessibilityRole="button"
                    >
                        <Text style={styles.sendText}>Go to Profile</Text>
                    </Pressable>
                </View>
            )}
        </View>
    );
};

// One comment: avatar, author, text, and an optional Reply button
const CommentRow = ({ comment, onReply }: { comment: Comment; onReply?: () => void }) => {
    const { styles } = useThemedStyles(createStyles);
    const { data: author } = useUser(comment.authorId);

    return (
        <View style={styles.commentContainer}>
            <View style={styles.commentHeader}>
                {author && <Avatar name={author.displayName} color={author.avatarColor} size={26} />}
                <Text style={styles.postAuthor}>{author?.displayName ?? 'Unknown User'}</Text>
            </View>
            <Text style={styles.content}>{comment.body}</Text>
            {onReply && (
                <Pressable onPress={onReply} hitSlop={8}>
                    <Text style={styles.link}>Reply</Text>
                </Pressable>
            )}
        </View>
    );
};

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        card: {
            // flexShrink lets the list scroll inside the sheet's max height
            flexShrink: 1,
            backgroundColor: colors.surface,
            padding: spacing.lg,
            gap: spacing.md,
        },
        loading: {
            alignItems: 'center',
            gap: spacing.sm,
            paddingVertical: spacing.md,
        },
        message: {
            color: colors.textMuted,
            ...typography.bodySmall,
            textAlign: 'center',
        },
        link: {
            color: colors.primary,
            ...typography.label,
        },
        thread: {
            marginBottom: spacing.sm,
        },
        reply: {
            marginLeft: spacing.xxl,
        },
        commentContainer: {
            marginBottom: spacing.sm,
            padding: spacing.md,
            gap: spacing.sm,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.sm,
            backgroundColor: colors.surfaceAlt,
        },
        commentHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
        },
        postAuthor: {
            ...typography.bodySmall,
            fontWeight: weights.bold,
            color: colors.primary,
        },
        content: {
            ...typography.body,
            color: colors.text,
        },
        composer: {
            gap: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: spacing.md,
        },
        replyChip: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.sm,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
        },
        replyChipText: {
            color: colors.textMuted,
            ...typography.bodySmall,
        },
        inputRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
        },
        input: {
            flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surfaceAlt,
            color: colors.text,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.md,
            ...typography.body,
        },
        sendButton: {
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 64,
        },
        sendDisabled: {
            opacity: 0.45,
        },
        sendText: {
            color: colors.onPrimary,
            fontWeight: weights.semibold,
        },
        errorText: {
            color: colors.danger,
            ...typography.bodySmall,
        },
        guestBanner: {
            alignItems: 'center',
            gap: spacing.md,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: spacing.md,
        },
    });

export { CommentModal };
