import { StyleSheet, Text, View } from 'react-native';

import { posts } from '../data';

export default function Index() {
    const picks = posts.filter((p) => p.type === 'pick');
	return (
		<View style={styles.container}>
			<Text style={styles.title}>Picks</Text>
			<Text>
				{picks.length} picks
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
