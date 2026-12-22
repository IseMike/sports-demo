import { StyleSheet, Text, View } from 'react-native';

import { posts } from '@/data';
import type { Palette } from '@/theme/palettes';
import { useThemedStyles } from '@/theme/useTheme';
import { spacing, typography } from '@/theme/token';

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
			gap: spacing.sm,
		},
		title: {
			...typography.title,
			color: colors.text,
		},
		count: {
			color: colors.textMuted,
		},
	});
