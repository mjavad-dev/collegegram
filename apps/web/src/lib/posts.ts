import { api } from "./apiClient";

export type PostTile = {
    id: number;
    coverUrl: string | null;
    mediaCount: number;
}

export type PostsPage = {
    posts: PostTile[];
    hasMore: boolean;
}

export const POSTS_PAGE_SIZE = 12;

export function fetchMyPosts(offset: number, limit=POSTS_PAGE_SIZE) {
    return api<PostsPage>(`/me/posts?limit=${limit}&offset=${offset}`);
}

export function safeImageSrc(url: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('/') && !url.startsWith('//')) return url;
    if (/^https:\/\//i.test(url)) return url;
    if (import.meta.env.DEV && /^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/i.test(url)) return url;
    return null;
}