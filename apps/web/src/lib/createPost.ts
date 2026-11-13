import { API_URL, ApiError, tokenStorage } from './apiClient';

export const MAX_SLIDES = 10;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_PIXELS = 50_000_000;
export const CAPTION_MAX = 2200;
export const TAGS_MAX = 30;
export const TAG_MAX_LENGTH = 50;
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 3;
export const PREVIEW_WIDTH = 720;
export const OUTPUT_WIDTH = 1080;

export const RATIOS = {
    '1:1': { value: 1, label: '۱:۱', title: 'مربع' },
    '4:5': { value: 0.8, label: '۴:۵', title: 'عمودی' },
} as const;
export type Ratio = keyof typeof RATIOS;

export type CropSettings = {
    rotation: 0 | 90 | 180 | 270;
    zoom: number;
    panX: number;
    panY: number;
};
export type Slide = { id: string; url: string; crop: CropSettings };
export type DetailsPatch = Partial<{
    caption: string;
    tagsText: string;
    closeFriendsOnly: boolean;
    commentsDisabled: boolean;
}>;
export type Draft = {
    caption: string;
    tagsText: string;
    closeFriendsOnly: boolean;
    commentsDisabled: boolean;
    ratio: Ratio;
};

export const DEFAULT_CROP: CropSettings = { rotation: 0, zoom: 1, panX: 0, panY: 0 };

export const faNumber = (n: number) => new Intl.NumberFormat('fa-IR').format(n);

export const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));

let slideCounter = 0;
export const nextSlideId = () => `slide-${Date.now()}-${(slideCounter += 1)}`;

export function frameSize(width: number, ratio: Ratio): { w: number; h: number } {
    return { w: width, h: Math.round(width / RATIOS[ratio].value) };
}

function isUnsafeChar(code: number, allowLineBreaks: boolean): boolean {
    if (allowLineBreaks && (code === 0x09 || code === 0x0a || code === 0x0d)) return false;
    return (
        code < 0x20 ||
        (code >= 0x7f && code <= 0x9f) ||
        (code >= 0x202a && code <= 0x202e) ||
        (code >= 0x2066 && code <= 0x2069)
    );
}

export function cleanText(value: string, allowLineBreaks = true): string {
    return Array.from(value)
        .filter((ch) => !isUnsafeChar(ch.codePointAt(0) ?? 0, allowLineBreaks))
        .join('');
}

function ascii(view: DataView, offset: number, length: number): string {
    let text = '';
    for (let i = 0; i < length; i += 1) text += String.fromCharCode(view.getUint8(offset + i));
    return text;
}

export function sniffImage(buffer: ArrayBuffer): { width: number; height: number } | null {
    const view = new DataView(buffer);
    try {
        if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a) {
        return { width: view.getUint32(16), height: view.getUint32(20) };
        }

        if (view.getUint16(0) === 0xffd8) {
        let i = 2;
        while (i + 4 <= view.byteLength) {
            if (view.getUint8(i) !== 0xff) return null;
            const marker = view.getUint8(i + 1);
            if (marker === 0xff) {
            i += 1;
            continue;
            }
            if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
            i += 2;
            continue;
            }
            const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
            if (isFrame) return { height: view.getUint16(i + 5), width: view.getUint16(i + 7) };
            if (marker === 0xda) return null;
            i += 2 + view.getUint16(i + 2);
        }
        return null;
        }

        if (ascii(view, 0, 4) === 'RIFF' && ascii(view, 8, 4) === 'WEBP') {
        const kind = ascii(view, 12, 4);
        if (kind === 'VP8X') {
            const w = view.getUint8(24) | (view.getUint8(25) << 8) | (view.getUint8(26) << 16);
            const h = view.getUint8(27) | (view.getUint8(28) << 8) | (view.getUint8(29) << 16);
            return { width: w + 1, height: h + 1 };
        }
        if (kind === 'VP8 ') {
            return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
        }
        if (kind === 'VP8L') {
            const bits = view.getUint32(21, true);
            return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
        }
        }
    } catch {
        return null;
    }
    return null;
}

export async function checkImageFile(file: File): Promise<string | null> {
    if (file.size === 0) return 'خالی است';
    if (file.size > MAX_FILE_BYTES) return 'بیشتر از ۱۰ مگابایت است';
    const info = sniffImage(await file.arrayBuffer());
    if (!info || info.width < 1 || info.height < 1) return 'عکس معتبر jpg، png یا webp نیست';
    if (info.width * info.height > MAX_PIXELS) return 'ابعادش خیلی بزرگ است';
    return null;
}

export function cropGeometry(
    imgW: number,
    imgH: number,
    rotation: number,
    zoom: number,
    frameW: number,
    frameH: number,
) {
    const turned = rotation % 180 !== 0;
    const rw = turned ? imgH : imgW;
    const rh = turned ? imgW : imgH;
    const scale = Math.max(frameW / rw, frameH / rh) * zoom;
    return {
        scale,
        ox: Math.max(0, (rw * scale - frameW) / 2),
        oy: Math.max(0, (rh * scale - frameH) / 2),
    };
}

export function drawSlide(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    frameW: number,
    frameH: number,
    crop: CropSettings,
): void {
    const g = cropGeometry(img.naturalWidth, img.naturalHeight, crop.rotation, crop.zoom, frameW, frameH);
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, frameW, frameH);
    ctx.translate(frameW / 2 + crop.panX * g.ox, frameH / 2 + crop.panY * g.oy);
    ctx.rotate((crop.rotation * Math.PI) / 180);
    ctx.scale(g.scale, g.scale);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
}

export function loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('image-load-failed'));
        img.src = url;
    });
}

export async function exportSlide(slide: Slide, ratio: Ratio): Promise<Blob> {
    const img = await loadImage(slide.url);
    const { w, h } = frameSize(OUTPUT_WIDTH, ratio);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas-unsupported');
    ctx.imageSmoothingQuality = 'high';
    drawSlide(ctx, img, w, h, slide.crop);
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('export-failed'))), 'image/jpeg', 0.9);
    });
}

export function parseTags(text: string): string[] {
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const part of cleanText(text, false).split(/[,\s،]+/)) {
        const tag = part.replace(/^#+/, '');
        const key = tag.toLowerCase();
        if (tag && !seen.has(key)) {
        seen.add(key);
        tags.push(tag);
        }
    }
    return tags;
}

export function validateDetails(caption: string, tagsText: string): string | null {
    if (caption.length > CAPTION_MAX) return `توضیح پست حداکثر ${faNumber(CAPTION_MAX)} کاراکتر باشد.`;
    const tags = parseTags(tagsText);
    if (tags.length > TAGS_MAX) return `حداکثر ${faNumber(TAGS_MAX)} تگ می‌توانی بگذاری.`;
    if (tags.some((tag) => tag.length > TAG_MAX_LENGTH)) return `هر تگ حداکثر ${faNumber(TAG_MAX_LENGTH)} کاراکتر باشد.`;
    return null;
}

const draftKey = (userId: number) => `cg_post_draft:${userId}`;

export function loadDraft(userId: number): Draft | null {
    try {
        const raw = localStorage.getItem(draftKey(userId));
        if (!raw) return null;
        const data: unknown = JSON.parse(raw);
        if (typeof data !== 'object' || data === null) return null;
        const d = data as Record<string, unknown>;
        return {
        caption: typeof d.caption === 'string' ? cleanText(d.caption).slice(0, CAPTION_MAX) : '',
        tagsText: typeof d.tagsText === 'string' ? cleanText(d.tagsText, false).slice(0, 1000) : '',
        closeFriendsOnly: d.closeFriendsOnly === true,
        commentsDisabled: d.commentsDisabled === true,
        ratio: d.ratio === '4:5' ? '4:5' : '1:1',
        };
    } catch {
        return null;
    }
}

export function saveDraft(userId: number, draft: Draft): void {
    try {
        const isEmpty =
        !draft.caption && !draft.tagsText && !draft.closeFriendsOnly && !draft.commentsDisabled && draft.ratio === '1:1';
        if (isEmpty) localStorage.removeItem(draftKey(userId));
        else localStorage.setItem(draftKey(userId), JSON.stringify(draft));
    } catch {
        // Draft storage is optional; failure must not block post creation.
    }
}

export function clearDraft(userId: number): void {
    try {
        localStorage.removeItem(draftKey(userId));
    } catch {
        // Failure to clear a draft must not break the application.
    }
}

export type PublishInput = {
    blobs: Blob[];
    caption: string;
    tags: string[];
    closeFriendsOnly: boolean;
    commentsDisabled: boolean;
};

export function publishPost(input: PublishInput, onProgress: (fraction: number) => void): Promise<{ id: number }> {
    return new Promise((resolve, reject) => {
        const form = new FormData();
        input.blobs.forEach((blob, i) => form.append('media', blob, `slide-${i + 1}.jpg`));
        const caption = cleanText(input.caption).trim();
        if (caption) form.append('caption', caption);
        if (input.tags.length > 0) form.append('tags', input.tags.join(','));
        form.append('closeFriendsOnly', String(input.closeFriendsOnly));
        form.append('commentsDisabled', String(input.commentsDisabled));

        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_URL}/posts`);
        const token = tokenStorage.get();
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.timeout = 120_000;

        xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(event.loaded / event.total);
        };
        xhr.onerror = () => reject(new ApiError(0, 'NETWORK_ERROR', ''));
        xhr.ontimeout = () => reject(new ApiError(0, 'NETWORK_ERROR', ''));
        xhr.onload = () => {
        let json: unknown = null;
        try {
            json = JSON.parse(xhr.responseText);
        } catch {
            // رRespone is not valid json
        }
        const body = (json ?? {}) as {
            post?: { id?: unknown };
            error?: { code?: string; message?: string; fields?: Record<string, string> };
        };
        if (xhr.status >= 200 && xhr.status < 300 && typeof body.post?.id === 'number') {
            resolve({ id: body.post.id });
            return;
        }
        if (xhr.status === 401) tokenStorage.clear();
        reject(new ApiError(xhr.status, body.error?.code ?? 'UNKNOWN', body.error?.message ?? '', body.error?.fields));
        };

        xhr.send(form);
    });
}