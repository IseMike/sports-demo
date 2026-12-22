import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { PostCard } from '@/components/PostCard';
import { useGames } from '@/hooks/useGame';
import { usePosts } from '@/hooks/usePosts';
import { useTeams } from '@/hooks/useTeam';
import { useUsers } from '@/hooks/useUser';
import type { Palette } from '@/theme/palettes';
import { useThemedStyles } from '@/theme/useTheme';
import { radius, spacing, typography, weights } from '@/theme/token';

export default function Posts() {
    const { styles, colors } = useThemedStyles(createStyles);
    const postsQuery = usePosts();
    const { data: posts, isRefetching } = postsQuery;
    // Wait for the reference data too, so cards never flash "Unknown User"
    const queries = [postsQuery, useUsers(), useTeams(), useGames()];
    const isPending = queries.some((q) => q.isPending);
    const isError = queries.some((q) => q.isError);
    const refetch = () => Promise.all(queries.map((q) => q.refetch()));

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
                <Text style={styles.message}>Couldn't load posts.</Text>
                <Pressable style={styles.retry} onPress={() => refetch()}>
                    <Text style={styles.retryText}>Try again</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={posts}
                keyExtractor={(post) => post.id}
                refreshing={isRefetching}
                onRefresh={refetch}
                renderItem={({ item: post }) => (
                    <View style={styles.row}>
                        <PostCard post={post} />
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
            paddingTop: spacing.xl,
            paddingHorizontal: spacing.lg,
        },
        center: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.md,
        },
        message: {
            ...typography.body,
            color: colors.text,
        },
        retry: {
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.xl,
        },
        retryText: {
            color: colors.onPrimary,
            fontWeight: weights.semibold,
        },
        row: {
            paddingVertical: spacing.sm,
        },
    });
