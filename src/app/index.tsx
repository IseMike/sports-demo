import { StyleSheet, Text, View } from 'react-native';

import { comments, games, posts, teams, users } from '../data';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sports Demo</Text>
      <Text>
        {users.length} users · {teams.length} teams · {games.length} games
      </Text>
      <Text>
        {posts.length} posts · {comments.length} comments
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
