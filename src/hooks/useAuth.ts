import { useAuthStore } from '../store/useAuthStore';
import { useUser } from './useUser';

// The one hook the rest of the app uses for "who is using the app?"
export function useAuth() {
    const currentUserId = useAuthStore((s) => s.currentUserId);
    const signIn = useAuthStore((s) => s.signIn);
    const signOut = useAuthStore((s) => s.signOut);
    const { data: user } = useUser(currentUserId);

    return {
        user: user ?? null,
        isSignedIn: currentUserId !== null,
        signIn,
        signOut,
    };
}
