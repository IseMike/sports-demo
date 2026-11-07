import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../data';
import { comments, users } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

const CommentModal = ({ post }: { post: Post }) =>{
    const { styles } = useThemedStyles(createStyles);
    const postComments = [...comments].filter((comment) => comment.postId === post.id);
    const postAuthorNames = postComments.map((comment) => {
        const user = [...users].find((user) => user.id === comment.authorId);
        return user ? user.displayName : 'Unknown User';
    });
    return (
        <View style={styles.card}>
            <FlatList
                data={postComments}
                keyExtractor={(comment) => comment.id}
                renderItem={({ item: comment }) => (
                    <View style={styles.commentContainer}>
                        <Text style={styles.postAuthor}>{postAuthorNames[postComments.indexOf(comment)]}:</Text>
                        <Text style={styles.content}>{comment.body}</Text>
                    </View>
                )}
            />
        </View>
    );
};


const createStyles = (colors: Palette) =>
    StyleSheet.create({
        card: {
            // flexShrink lets the list scroll inside the sheet's max height
            flexShrink: 1,
            backgroundColor: colors.surface,
            padding: 20,
        },
        content: {
            fontSize: 16,
            marginTop: 10,
            color: colors.text,
        },
        postAuthor: {
            fontSize: 14,
            fontWeight: 'bold',
            color: colors.primary,
            marginTop: 10,
        },
        commentContainer: {
            marginBottom: 8,
            padding: 8,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            backgroundColor: colors.surfaceAlt,
        },
    });

export { CommentModal };
