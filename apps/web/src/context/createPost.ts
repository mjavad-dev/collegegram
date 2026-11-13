import { createContext, useContext } from 'react';

export type CreatePostContextValue = {
    isOpen: boolean;
    openCreate: () => void;
    closeCreate: () => void;
    postsVersion: number;
    notifyPostCreated: () => void;
};

export const CreatePostContext = createContext<CreatePostContextValue | null>(null);

export function useCreatePost(): CreatePostContextValue {
    const ctx = useContext(CreatePostContext);
    if (!ctx) throw new Error('useCreatePost must be used inside <CreatePostProvider>');
    return ctx;
}