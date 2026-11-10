import { useQuery } from '@tanstack/react-query';

import { fetchUsers } from '../api/reference';

// One shared request for ALL users. Every card that asks for a user reuses it.
export const useUsers = () =>
    useQuery({ queryKey: ['users'], queryFn: fetchUsers, staleTime: Infinity });

// Same query key, so no extra request: `select` just picks one user from the list.
export const useUser = (id: string | null | undefined) =>
    useQuery({
        queryKey: ['users'],
        queryFn: fetchUsers,
        staleTime: Infinity,
        select: (users) => (id ? users.find((u) => u.id === id) : undefined),
    });
