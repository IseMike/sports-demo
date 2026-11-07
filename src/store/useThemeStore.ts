import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeState {
    mode: ThemeMode;
    // True once the saved mode has been read from storage (not itself saved)
    hydrated: boolean;
    setMode: (mode: ThemeMode) => void;
}

// Appearance.setColorScheme makes useColorScheme() follow our choice app-wide.
// 'auto' hands control back to the phone's system setting.
const applyMode = (mode: ThemeMode) => {
    Appearance.setColorScheme(mode === 'system' ? 'auto' : mode);
};

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            mode: 'system',
            hydrated: false,
            setMode: (mode) => {
                applyMode(mode);
                set({ mode });
            },
        }),
        {
            name: 'theme-mode',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({ mode: state.mode }),
            onRehydrateStorage: () => (state) => {
                applyMode(state?.mode ?? 'system');
                useThemeStore.setState({ hydrated: true });
            },
        },
    ),
);
