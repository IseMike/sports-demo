import { StyleSheet, Text, View } from 'react-native';
import type { Post } from '../data';
import { games, users } from '../data';
import { GameCard } from './GameCard';

const PostCard = ({ post }: { post: Post }) =>{
    const userName = [...users].find((user) => user.id === post.authorId)?.displayName ?? 'Unknown User';
    const gameVersus = [...games].find((g) => g.id === post.gameId);
    return (
        <View style={styles.card}>
            <Text style={styles.title}>{userName}</Text>
            <Text style={styles.content}>{post.body}</Text>
            {gameVersus && (
                <GameCard gameVersus={gameVersus} />
            )}
        </View>
    );
};


const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 10,
        elevation: 5,
        padding: 20,
        marginVertical: 20,
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: '#cccccc',
        shadowColor: '#000000',
        shadowOpacity: 0.3,
        shadowRadius: 5,
            shadowOffset: {
            width: 0,
            height: 3
        }
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#cccccc',
        paddingBottom: 5,
    },
    content: {
        fontSize: 16,
        marginTop: 10,
        color: '#333333',
    },
    gameVersus: {
        fontSize: 14,
        color: '#666666',
    }

});

export { PostCard };
