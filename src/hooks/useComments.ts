import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { addComment, fetchComments } from '../api/comments';
import type { Comment, Post } from '../data';
import { useAuthStore } from '../store/useAuthStore';

export const useComments = (postId: string) =>
    useQuery({
        queryKey: ['comments', postId],
        queryFn: () => fetchComments(postId),
    });

// Post a comment (or a reply, if parentId is given) as the signed-in user.
// Not optimistic: the new comment needs the server's ID, so the UI waits for it
// (the mutation's `isPending` is handy for a "sending..." state).
export function useAddComment() {
    const queryClient = useQueryClient();
    const userId = useAuthStore((s) => s.currentUserId);

    return useMutation({
        mutationFn: (input: { postId: string; body: string; parentId?: string | null }) => {
            if (!userId) {
                throw new Error('Not signed in');
            }
            return addComment({ ...input, authorId: userId });
        },

        onSuccess: (comment) => {
            // Add the new comment to that post's list...
            queryClient.setQueryData<Comment[]>(['comments', comment.postId], (old = []) => [
                ...old,
                comment,
            ]);
            // ...and bump the count shown on the post card
            queryClient.setQueryData<Post[]>(['posts'], (old) =>
                old?.map((p) =>
                    p.id === comment.postId ? { ...p, commentCount: p.commentCount + 1 } : p,
                ),
            );
        },
    });
}
