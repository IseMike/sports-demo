import { StyleSheet, Text, View } from 'react-native';

import { posts } from '../data';
import type { Palette } from '../theme/palettes';
import { useThemedStyles } from '../theme/useTheme';

export default function Index() {
	const { styles } = useThemedStyles(createStyles);
	const picks = posts.filter((p) => p.type === 'pick');
	return (
		<View style={styles.container}>
			<Text style={styles.title}>Picks</Text>
			<Text style={styles.count}>
				{picks.length} picks
			</Text>
		</View>
	);
}

const createStyles = (colors: Palette) =>
	StyleSheet.create({
		container: {
			flex: 1,
			alignItems: 'center',
			justifyContent: 'center',
			gap: 6,
		},
		title: {
			fontSize: 24,
			fontWeight: '700',
			color: colors.text,
		},
		count: {
			color: colors.textMuted,
		},
	});
