import { Layers } from 'lucide-react';
import { safeImageSrc, type PostTile as Tile } from '../../lib/posts';

export default function PostTile({ post }: { post: Tile }) {
    const src = safeImageSrc(post.coverUrl);

    return (
        <div className="relative aspect-square select-none overflow-hidden bg-subtle sm:rounded-[8px]">
            {src && (
                <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                />
            )}
            {post.mediaCount > 1 && (
                <span role="img" aria-label="چند تصویر" className="absolute top-[8px] right-[8px] text-white drop-shadow">
                <Layers size={18} strokeWidth={2} />
                </span>
            )}
        </div>
    );
}