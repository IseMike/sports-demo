import { StyleSheet, Text, View } from 'react-native';

import { getTextColor } from '../theme/color';
import { weights } from '@/theme/token';

// A colored circle with the person's initials, e.g. "Marcus Reyes" -> "MR"
const Avatar = ({ name, color, size = 48 }: { name: string; color: string; size?: number }) => {
    const initials = name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <View
            style={[
                styles.circle,
                { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
            ]}
        >
            <Text style={[styles.initials, { color: getTextColor(color), fontSize: size * 0.38 }]}>
                {initials}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    circle: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    initials: {
        fontWeight: weights.bold,
    },
});

export { Avatar };
