import { useQuery } from '@tanstack/react-query';

import { fetchPosts } from '../api/posts';

// Returns { data, isPending, isError, refetch, isRefetching, ... }
export const usePosts = () =>
    useQuery({ queryKey: ['posts'], queryFn: fetchPosts });

// TODO: usePost(id) that picks one post out of the cached list with `select`
