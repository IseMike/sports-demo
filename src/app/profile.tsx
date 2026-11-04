import { Button, StyleSheet, View } from 'react-native';

export default function Index() {
    return (
        <View style={styles.container}>
            <Button title="Go to Profile" />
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
