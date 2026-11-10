import { create } from 'zustand';

// Tiny non-persisted store: lets any component open the sign-in prompt, which
// is rendered once at the root of the app (see SignInPrompt in _layout.tsx).
interface SignInPromptState {
    visible: boolean;
    show: () => void;
    hide: () => void;
}

export const useSignInPromptStore = create<SignInPromptState>((set) => ({
    visible: false,
    show: () => set({ visible: true }),
    hide: () => set({ visible: false }),
}));
