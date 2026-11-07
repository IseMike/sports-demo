import { StyleSheet, Text, View } from 'react-native';

import { ThemeToggle } from '../components/ThemeToggle';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

export default function Profile() {
    const { styles } = useThemedStyles(createStyles);
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Appearance</Text>
            <Text style={styles.caption}>Choose how the app looks.</Text>
            <ThemeToggle />
        </View>
    );
}

const createStyles = (colors: Palette) =>
    StyleSheet.create({
        container: {
            flex: 1,
            padding: 20,
            gap: 12,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            color: colors.text,
        },
        caption: {
            fontSize: 14,
            color: colors.textMuted,
        },
    });
