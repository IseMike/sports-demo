import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../data';
import { games, users } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';
import { CommentModal } from './CommentModal';
import { GameCard } from './GameCard';

const PostCard = ({ post }: { post: Post }) =>{
    const { styles, colors } = useThemedStyles(createStyles);
    const userName = [...users].find((user) => user.id === post.authorId)?.displayName ?? 'Unknown User';
    const gameVersus = [...games].find((g) => g.id === post.gameId);
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={styles.card}>
            <Text style={styles.title}>{userName}</Text>
            <Text style={styles.content}>{post.body}</Text>
            {gameVersus && (
                <GameCard gameVersus={gameVersus} />
            )}
            {post.commentCount > 0 && (
                <Modal
                    animationType="slide"
                    transparent={true}
                    statusBarTranslucent
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.overlay}>
                        {/* Tapping the dark area closes the modal */}
                        <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalVisible(false)} />
                        <View style={styles.sheet}>
                            <CommentModal post={post} />
                        </View>
                    </View>
                </Modal>
            )}
            <View style={styles.bar}>
                <View style={styles.barItem}>
                    <SimpleLineIcons name="like" size={24} color={colors.textMuted} />
                    <Text style={styles.count}>{post.likes}</Text>
                </View>
                <View style={styles.barItem} onTouchStart={() => setModalVisible(true)}>
                    <SimpleLineIcons name="speech" size={24} color={colors.textMuted} />
                    <Text style={styles.count}>{post.commentCount}</Text>
                </View>
                <SimpleLineIcons name="share" size={24} color={colors.textMuted} />
            </View>
        </View>
    );
};


const createStyles = (colors: Palette, isDark: boolean) =>
    StyleSheet.create({
        card: {
            backgroundColor: colors.surface,
            borderRadius: 14,
            padding: 20,
            marginVertical: 20,
            marginHorizontal: 5,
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
        title: {
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 5,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingBottom: 5,
            color: colors.text,
        },
        content: {
            fontSize: 16,
            marginTop: 10,
            color: colors.text,
        },
        bar: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 10,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surfaceAlt,
            borderRadius: 8,
            padding: 10,
        },
        barItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        count: {
            color: colors.textMuted,
        },
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.overlay,
        },
        sheet: {
            width: '90%',
            maxHeight: '70%',
            backgroundColor: colors.surface,
            borderRadius: 16,
            overflow: 'hidden',
        },
    });

export { PostCard };
