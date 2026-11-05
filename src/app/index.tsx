import { FlatList, StyleSheet, View } from 'react-native';

import { posts } from '../data';

import { PostCard } from '../components/PostCard';

export default function Leaderboard() {
    const postList = [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return (
        <View style={styles.container}>
            <FlatList
                data={postList}
                keyExtractor={(post) => post.id}
                renderItem={({ item: post }) => (
                    <View style={styles.row}>
						<PostCard post={post} />
					</View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 20,
        paddingHorizontal: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 12,
    },
    row: {
        paddingVertical: 8,
    },
});
