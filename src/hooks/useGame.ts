import { useQuery } from '@tanstack/react-query';

import { fetchGames } from '../api/reference';

export const useGames = () =>
    useQuery({ queryKey: ['games'], queryFn: fetchGames, staleTime: Infinity });

export const useGame = (id: string | null | undefined) =>
    useQuery({
        queryKey: ['games'],
        queryFn: fetchGames,
        staleTime: Infinity,
        select: (games) => (id ? games.find((g) => g.id === id) : undefined),
    });
