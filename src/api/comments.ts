import type { Comment } from '../data';
import { simulateLatency, simulateNetwork } from './client';
import { db } from './db';

export interface NewComment {
    postId: string;
    authorId: string;
    body: string;
    parentId?: string | null;
}

export async function fetchComments(postId: string): Promise<Comment[]> {
    return simulateNetwork(db.comments.filter((c) => c.postId === postId));
}

export async function addComment(input: NewComment): Promise<Comment> {
    await simulateLatency(300);

    // 1. Validate
    const body = input.body.trim();
    if (!body) {
        throw new Error('Comment cannot be empty');
    }
    const postIndex = db.posts.findIndex((p) => p.id === input.postId);
    if (postIndex === -1) {
        throw new Error(`Post ${input.postId} not found`);
    }

    // 2. Work out the parent. Threads are one level deep, so a reply to a
    //    reply is attached to the original top-level comment instead.
    let parentId: string | null = null;
    if (input.parentId) {
        const parent = db.comments.find(
            (c) => c.id === input.parentId && c.postId === input.postId,
        );
        if (!parent) {
            throw new Error(`Parent comment ${input.parentId} not found on this post`);
        }
        parentId = parent.parentId ?? parent.id;
    }

    // 3. Build the new comment (timestamp in the same format as the mock data)
    const comment: Comment = {
        id: `c-new-${Date.now()}-${db.comments.length}`,
        postId: input.postId,
        authorId: input.authorId,
        parentId,
        body,
        likes: 0,
        createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    };
    db.comments.push(comment);

    // 4. Bump the post's comment count (new object, never edit the old one)
    const post = db.posts[postIndex];
    db.posts[postIndex] = { ...post, commentCount: post.commentCount + 1 };

    return comment;
}
