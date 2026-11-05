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
        justifyContent: 'flex-start',
        gap: 6,
        marginTop: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
    },
});
