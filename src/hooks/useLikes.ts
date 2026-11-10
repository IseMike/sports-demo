import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchLikedPostIds, toggleLike } from '../api/posts';
import type { Post } from '../data';
import { useAuthStore } from '../store/useAuthStore';

// The IDs of the posts the signed-in user has liked. Empty for guests.
export function useLikedPosts() {
    const userId = useAuthStore((s) => s.currentUserId);
    return useQuery({
        queryKey: ['likes', userId],
        queryFn: () => fetchLikedPostIds(userId ?? ''),
        enabled: userId !== null,
    });
}

// Like or unlike a post. The heart and the count update instantly (optimistic);
// if the "server" fails, everything rolls back to what it was.
export function useToggleLike() {
    const queryClient = useQueryClient();
    const userId = useAuthStore((s) => s.currentUserId);

    return useMutation({
        mutationFn: (postId: string) => {
            if (!userId) {
                throw new Error('Not signed in');
            }
            return toggleLike(postId, userId);
        },

        onMutate: async (postId) => {
            // Stop in-flight refetches from overwriting our optimistic update
            await queryClient.cancelQueries({ queryKey: ['posts'] });
            await queryClient.cancelQueries({ queryKey: ['likes', userId] });

            // Save what the cache looked like, in case we need to roll back
            const previousPosts = queryClient.getQueryData<Post[]>(['posts']);
            const previousLiked = queryClient.getQueryData<string[]>(['likes', userId]);
            const wasLiked = previousLiked?.includes(postId) ?? false;

            // Update the cache with NEW arrays and objects, never edit in place
            queryClient.setQueryData<Post[]>(['posts'], (old) =>
                old?.map((p) =>
                    p.id === postId ? { ...p, likes: p.likes + (wasLiked ? -1 : 1) } : p,
                ),
            );
            queryClient.setQueryData<string[]>(['likes', userId], (old = []) =>
                wasLiked ? old.filter((id) => id !== postId) : [...old, postId],
            );

            return { previousPosts, previousLiked };
        },

        onError: (_error, _postId, context) => {
            if (context?.previousPosts) {
                queryClient.setQueryData(['posts'], context.previousPosts);
            }
            if (context?.previousLiked) {
                queryClient.setQueryData(['likes', userId], context.previousLiked);
            }
        },

        // Either way, re-sync with the server's version when done
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] });
            queryClient.invalidateQueries({ queryKey: ['likes', userId] });
        },
    });
}
