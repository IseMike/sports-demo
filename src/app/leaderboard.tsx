import { FlatList, StyleSheet, Text, View } from 'react-native';

import { users } from '../data';

export default function Leaderboard() {
    const ranked = [...users].sort((a, b) => b.stats.points - a.stats.points);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Leaderboard</Text>
            <FlatList
                data={ranked}
                keyExtractor={(user) => user.id}
                renderItem={({ item, index }) => (
                    <Text style={styles.row}>
                        {index + 1}. {item.displayName} - {item.stats.points} points
                    </Text>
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