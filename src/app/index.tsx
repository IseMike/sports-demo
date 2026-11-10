import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { PostCard } from '../components/PostCard';
import { useGames } from '../hooks/useGame';
import { usePosts } from '../hooks/usePosts';
import { useTeams } from '../hooks/useTeam';
import { useUsers } from '../hooks/useUser';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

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
            paddingTop: 20,
            paddingHorizontal: 16,
        },
        center: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
        },
        message: {
            fontSize: 16,
            color: colors.text,
        },
        retry: {
            backgroundColor: colors.primary,
            borderRadius: 10,
            paddingVertical: 10,
            paddingHorizontal: 20,
        },
        retryText: {
            color: colors.onPrimary,
            fontWeight: '600',
        },
        row: {
            paddingVertical: 8,
        },
    });
