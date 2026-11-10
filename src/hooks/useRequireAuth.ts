import { useSignInPromptStore } from '../store/useSignInPromptStore';
import { useAuth } from './useAuth';

// Returns a function that runs `action` for signed-in users, and shows the
// themed sign-in prompt to guests. Call the hook at the top of the component,
// then use the result inside handlers:
//   const requireAuth = useRequireAuth();
//   <Pressable onPress={() => requireAuth(() => like(post.id))} />
export function useRequireAuth() {
    const { isSignedIn } = useAuth();
    const showPrompt = useSignInPromptStore((s) => s.show);

    return (action: () => void) => {
        if (isSignedIn) {
            action();
            return;
        }
        showPrompt();
    };
}
