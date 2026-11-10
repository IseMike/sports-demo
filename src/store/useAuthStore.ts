import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// The demo user the "Sign in" button logs in as.
export const DEMO_USER_ID = 'u001';

interface AuthState {
    // null means guest: they can read, but not like or comment
    currentUserId: string | null;
    // True once the saved login has been read from storage (not itself saved)
    hydrated: boolean;
    signIn: (userId: string) => void;
    signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            currentUserId: null,
            hydrated: false,
            signIn: (userId) => set({ currentUserId: userId }),
            signOut: () => set({ currentUserId: null }),
        }),
        {
            name: 'auth',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({ currentUserId: state.currentUserId }),
            onRehydrateStorage: () => () => {
                useAuthStore.setState({ hydrated: true });
            },
        },
    ),
);

// TODO: in src/app/_layout.tsx, wait for BOTH this store's `hydrated` and the
// theme store's `hydrated` before hiding the splash screen.
