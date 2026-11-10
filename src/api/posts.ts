import type { Post } from '../data';
import { simulateLatency, simulateNetwork } from './client';
import { db } from './db';

export async function fetchPosts(): Promise<Post[]> {
    return simulateNetwork([...db.posts]);
}

// Which posts has this user liked? Returns just the IDs.
export async function fetchLikedPostIds(userId: string): Promise<string[]> {
    return simulateNetwork([...(db.likes.get(userId) ?? [])]);
}

export async function toggleLike(postId: string, userId: string): Promise<Post> {
    await simulateLatency(300); // the "server" takes a moment to respond

    // 1. Find the post
    const index = db.posts.findIndex((p) => p.id === postId);
    if (index === -1) {
        throw new Error(`Post ${postId} not found`);
    }

    // 2. Get this user's set of liked post IDs (or start an empty one)
    const liked = db.likes.get(userId) ?? new Set<string>();
    const alreadyLiked = liked.has(postId);

    // 3. Flip the like
    if (alreadyLiked) {
        liked.delete(postId);
    } else {
        liked.add(postId);
    }
    db.likes.set(userId, liked);

    // 4. Replace the post with a NEW object, never edit the old one
    const post = db.posts[index];
    const updated: Post = { ...post, likes: post.likes + (alreadyLiked ? -1 : 1) };
    db.posts[index] = updated;

    return updated;
}
