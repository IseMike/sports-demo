import { StyleSheet, Text, View } from 'react-native';

import { games } from '../data';

export default function Index() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Scores</Text>
            <Text>
                {games.length} games
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
    },
});
