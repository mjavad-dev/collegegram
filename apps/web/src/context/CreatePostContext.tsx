import { useCallback, useMemo, useState, type ReactNode } from 'react';
import CreatePostDialog from '../components/post/CreatePostDialog';
import { CreatePostContext } from './createPost';

export function CreatePostProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [postsVersion, setPostsVersion] = useState(0);

    const openCreate = useCallback(() => setIsOpen(true), []);
    const closeCreate = useCallback(() => setIsOpen(false), []);
    const notifyPostCreated = useCallback(() => setPostsVersion((v) => v + 1), []);

    const value = useMemo(
        () => ({ isOpen, openCreate, closeCreate, postsVersion, notifyPostCreated }),
        [isOpen, openCreate, closeCreate, postsVersion, notifyPostCreated],
    );

    return (
        <CreatePostContext.Provider value={value}>
        {children}
        <CreatePostDialog />
        </CreatePostContext.Provider>
    );
}