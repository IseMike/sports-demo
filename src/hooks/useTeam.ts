import { useQuery } from '@tanstack/react-query';

import { fetchTeams } from '../api/reference';

export const useTeams = () =>
    useQuery({ queryKey: ['teams'], queryFn: fetchTeams, staleTime: Infinity });

export const useTeam = (id: string | null | undefined) =>
    useQuery({
        queryKey: ['teams'],
        queryFn: fetchTeams,
        staleTime: Infinity,
        select: (teams) => (id ? teams.find((t) => t.id === id) : undefined),
    });
