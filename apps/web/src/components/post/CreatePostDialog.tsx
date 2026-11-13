import { useEffect, useReducer, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, ChevronRight, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/auth';
import { useCreatePost } from '../../context/createPost';
import { useToast } from '../ui/Toast';
import { ApiError } from '../../lib/apiClient';
import { messageFor } from '../../lib/errorMessages';
import {
    DEFAULT_CROP,
    MAX_SLIDES,
    ZOOM_MAX,
    ZOOM_MIN,
    checkImageFile,
    clamp,
    clearDraft,
    exportSlide,
    faNumber,
    loadDraft,
    nextSlideId,
    parseTags,
    publishPost,
    saveDraft,
    validateDetails,
    type CropSettings,
    type DetailsPatch,
    type Draft,
    type Ratio,
    type Slide,
} from '../../lib/createPost';
import { CaptionPanel, DropZone, PreviewPane, SizePanel } from './CreatePostSteps';

type Step = 1 | 2 | 3;
type Publish = { 
    status: 'idle' | 'uploading' | 'error';
    progress: number;
    error: string | null 
};

type State = {
    step: Step;
    ratio: Ratio;
    slides: Slide[];
    current: number;
    caption: string;
    tagsText: string;
    closeFriendsOnly: boolean;
    commentsDisabled: boolean;
    notice: string | null;
    publish: Publish;
};

const idlePublish: Publish = { status: 'idle', progress: 0, error: null };

const initialState: State = {
    step: 1,
    ratio: '1:1',
    slides: [],
    current: 0,
    caption: '',
    tagsText: '',
    closeFriendsOnly: false,
    commentsDisabled: false,
    notice: null,
    publish: idlePublish,
};

type Action =
  | { type: 'add'; slides: Slide[] }
    | { type: 'remove'; id: string }
    | { type: 'select'; index: number }
    | { type: 'go'; step: Step }
    | { type: 'ratio'; ratio: Ratio }
    | { type: 'crop'; patch: Partial<Pick<CropSettings, 'zoom' | 'panX' | 'panY'>> }
    | { type: 'rotate' }
    | { type: 'resetCrop' }
    | { type: 'details'; patch: DetailsPatch }
    | { type: 'notice'; message: string | null }
    | { type: 'draft'; draft: Draft }
    | { type: 'publishStart' }
    | { type: 'progress'; value: number }
    | { type: 'publishFail'; message: string }
    | { type: 'reset' };

function changeCurrentCrop(state: State, change: (crop: CropSettings) => CropSettings): State {
    return {
        ...state,
        slides: state.slides.map((slide, i) => (i === state.current ? { ...slide, crop: change(slide.crop) } : slide)),
    };
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'add': {
        const room = MAX_SLIDES - state.slides.length;
        return { ...state, slides: [...state.slides, ...action.slides.slice(0, room)] };
        }
        case 'remove': {
        const index = state.slides.findIndex((slide) => slide.id === action.id);
        if (index < 0) return state;
        const slides = state.slides.filter((slide) => slide.id !== action.id);
        const shifted = index < state.current ? state.current - 1 : state.current;
        return {
            ...state,
            slides,
            current: clamp(shifted, 0, Math.max(0, slides.length - 1)),
            step: slides.length === 0 ? 1 : state.step,
        };
        }
        case 'select':
        return { ...state, current: clamp(action.index, 0, Math.max(0, state.slides.length - 1)) };
        case 'go':
        if (action.step > 1 && state.slides.length === 0) return state;
        return { ...state, step: action.step, publish: idlePublish };
        case 'ratio':
        return { ...state, ratio: action.ratio };
        case 'crop':
        return changeCurrentCrop(state, (crop) => ({
            ...crop,
            zoom: clamp(action.patch.zoom ?? crop.zoom, ZOOM_MIN, ZOOM_MAX),
            panX: clamp(action.patch.panX ?? crop.panX, -1, 1),
            panY: clamp(action.patch.panY ?? crop.panY, -1, 1),
        }));
        case 'rotate':
        return changeCurrentCrop(state, (crop) => ({
            ...crop,
            rotation: ((crop.rotation + 90) % 360) as CropSettings['rotation'],
            panX: 0,
            panY: 0,
        }));
        case 'resetCrop':
        return changeCurrentCrop(state, () => DEFAULT_CROP);
        case 'details':
        return { ...state, ...action.patch, publish: idlePublish };
        case 'notice':
        return { ...state, notice: action.message };
        case 'draft':
        return { ...state, ...action.draft };
        case 'publishStart':
        return { ...state, notice: null, publish: { status: 'uploading', progress: 0, error: null } };
        case 'progress':
        return { ...state, publish: { ...state.publish, progress: clamp(action.value, 0, 1) } };
        case 'publishFail':
        return { ...state, publish: { status: 'error', progress: 0, error: action.message } };
        case 'reset':
        return initialState;
    }
}

const STEPS = [
    { step: 1, label: 'رسانه' },
    { step: 2, label: 'اندازه' },
    { step: 3, label: 'توضیح' },
] as const;

function releaseSlides(slides: Slide[]) {
    slides.forEach((slide) => URL.revokeObjectURL(slide.url));
}

export default function CreatePostDialog() {
    const { isOpen, closeCreate, notifyPostCreated } = useCreatePost();
    const { showToast } = useToast();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [state, dispatch] = useReducer(reducer, initialState);
    const checkingRef = useRef(false);

    const userId = user?.id;
    const busy = state.publish.status === 'uploading';
    const hasSlides = state.slides.length > 0;
    const currentSlide = state.slides[state.current];
    const detailsProblem = validateDetails(state.caption, state.tagsText);

    useEffect(() => {
        if (!isOpen || userId === undefined) return;
        const draft = loadDraft(userId);
        if (draft) dispatch({ type: 'draft', draft });
    }, [isOpen, userId]);

    useEffect(() => {
        if (!isOpen || userId === undefined) return;
        const timer = window.setTimeout(() => {
        saveDraft(userId, {
            caption: state.caption,
            tagsText: state.tagsText,
            closeFriendsOnly: state.closeFriendsOnly,
            commentsDisabled: state.commentsDisabled,
            ratio: state.ratio,
        });
        }, 500);
        return () => window.clearTimeout(timer);
    }, [isOpen, userId, state.caption, state.tagsText, state.closeFriendsOnly, state.commentsDisabled, state.ratio]);

    function requestClose() {
        if (busy) return;
        if (hasSlides && !window.confirm('اگه ببندی همه تغییرات حدف میشنا :(')) return;
        releaseSlides(state.slides);
        dispatch({ type: 'reset' });
        closeCreate();
    }

    async function addFiles(files: File[]) {
        if (files.length === 0 || checkingRef.current) return;
        const room = MAX_SLIDES - state.slides.length;
        if (room <= 0) {
        dispatch({ type: 'notice', message: `حداکثر ${faNumber(MAX_SLIDES)} عکس` });
        return;
        }

        checkingRef.current = true;
        try {
        const accepted: Slide[] = [];
        const problems: string[] = [];
        for (const file of files.slice(0, room)) {
            const problem = await checkImageFile(file);
            if (problem) problems.push(`«(file.name)» ${problem}.`);
            else accepted.push({ id: nextSlideId(), url: URL.createObjectURL(file), crop: DEFAULT_CROP });
        }
        if (files.length > room) problems.push(`فقط ${faNumber(room)} عکس جا داری.`);
        dispatch({ type: 'add', slides: accepted });
        dispatch({ type: 'notice', message: problems.length > 0 ? problems.join(' ') : null });
        } finally {
        checkingRef.current = false;
        }
    }

    function removeSlide(id: string) {
        const target = state.slides.find((slide) => slide.id === id);
        if (target) URL.revokeObjectURL(target.url);
        dispatch({ type: 'remove', id });
    }

    async function publish() {
        if (busy || !hasSlides || detailsProblem) return;
        dispatch({ type: 'publishStart' });
        try {
        const blobs: Blob[] = [];
        for (const slide of state.slides) blobs.push(await exportSlide(slide, state.ratio));

        await publishPost(
            {
            blobs,
            caption: state.caption,
            tags: parseTags(state.tagsText),
            closeFriendsOnly: state.closeFriendsOnly,
            commentsDisabled: state.commentsDisabled,
            },
            (value) => dispatch({ type: 'progress', value }),
        );

        releaseSlides(state.slides);
        if (userId !== undefined) clearDraft(userId);
        dispatch({ type: 'reset' });
        closeCreate();
        notifyPostCreated();
        showToast('پست شما منتشر شد.');
        navigate('/profile');
        } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
            window.location.assign('/login');
            return;
        }
        dispatch({
            type: 'publishFail',
            message: err instanceof ApiError ? messageFor(err) : 'پردازش عکس‌ها با مشکل مواجه شد :(',
        });
        }
    }

    function handlePrimary() {
        if (busy) return;
        if (state.step < 3) {
        if (hasSlides) dispatch({ type: 'go', step: (state.step + 1) as Step });
        return;
        }
        void publish();
    }

    const primaryLabel = busy
        ? `در حال بارگذاری`
        : state.step < 3
        ? 'ادامه'
        : 'انتشار پست';
    const primaryDisabled = busy || !hasSlides || (state.step === 3 && detailsProblem !== null);
    const banner = state.publish.error ?? state.notice;

    return (
        <Dialog.Root
        open={isOpen}
        onOpenChange={(next) => {
            if (!next) requestClose();
        }}
        >
        <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45 backdrop-blur-md" />
            <Dialog.Content
            dir="rtl"
            aria-describedby={undefined}
            onInteractOutside={(event) => event.preventDefault()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => event.preventDefault()}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-surface md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[calc(100dvh-32px)] md:w-[960px] md:max-w-[calc(100vw-32px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[24px] md:shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_rgba(20,20,26,0.14)]"
            >
            <header className="shrink-0 border-b border-outline-variant">
                <div className="flex items-center gap-[12px] px-[20px] py-[12px]">
                <Dialog.Close asChild>
                    <button
                    type="button"
                    disabled={busy}
                    aria-label="بستن"
                    className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle disabled:opacity-50"
                    >
                    <X size={20} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                </Dialog.Close>

                {state.step > 1 && (
                    <button
                    type="button"
                    disabled={busy}
                    aria-label="مرحله‌ی قبل"
                    onClick={() => dispatch({ type: 'go', step: (state.step - 1) as Step })}
                    className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle disabled:opacity-50"
                    >
                    <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                )}

                <div className="flex flex-col">
                    <Dialog.Title className="text-[15px] leading-[22px] font-bold text-ink">پست تازه</Dialog.Title>
                    <span className="flex items-center gap-[4px] text-[11px] leading-[16px] text-muted">
                    <Check size={12} strokeWidth={2.5} className="text-emerald-600" aria-hidden="true" />
                    ذخیره‌ی خودکار در پیش‌نویس
                    </span>
                </div>

                

                <div className="flex-1" />
                <button
                    type="button"
                    onClick={handlePrimary}
                    disabled={primaryDisabled}
                    className="h-[36px] shrink-0 cursor-pointer rounded-full bg-primary px-[18px] text-[13px] font-bold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {primaryLabel}
                </button>
                </div>

                <ol className="grid grid-cols-3 gap-[8px] px-[20px] pb-[10px]">
                {STEPS.map(({ step, label }) => {
                    const done = step < state.step;
                    const active = step === state.step;
                    return (
                    <li key={step} aria-current={active ? 'step' : undefined} className="flex flex-col gap-[6px]">
                        <span
                        className={`h-[3px] rounded-full ${
                            active ? 'bg-primary' : done ? 'bg-primary/40' : 'bg-outline-variant'
                        }`}
                        />
                        
                        <span
                        className={`flex items-center justify-center gap-[4px] text-[11px] leading-[16px] ${
                            active ? 'font-bold text-ink' : 'text-muted'
                        }`}
                        >
                        {done && <Check size={12} strokeWidth={2.5} className="text-primary" aria-hidden="true" />} 
                        {label}
                        </span>
                    </li>
                    );
                })}
                </ol>
            </header>

            <div
                inert={busy}
                className={`flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-none ${
                hasSlides ? 'md:h-[520px]' : 'md:h-[380px]'
                }`}
            >
                {banner && (
                <p role="alert" className="mx-[20px] mt-[12px] rounded-field bg-active px-[14px] py-[10px] text-sub text-on-active">
                    {banner}
                </p>
                )}

                {!hasSlides ? (
                <DropZone onFiles={(files) => void addFiles(files)} />
                ) : (
                <div className="flex min-h-0 flex-1 flex-col md:flex-row">
                    <PreviewPane
                    slides={state.slides}
                    current={state.current}
                    ratio={state.ratio}
                    interactive={state.step === 2}
                    canRemove={state.step === 1}
                    onSelect={(index) => dispatch({ type: 'select', index })}
                    onAdd={(files) => void addFiles(files)}
                    onRemove={removeSlide}
                    onPan={(panX, panY) => dispatch({ type: 'crop', patch: { panX, panY } })}
                    showAdd={state.step !== 3}
                    />
                    {state.step === 2 && (
                    <SizePanel
                        ratio={state.ratio}
                        crop={currentSlide?.crop ?? DEFAULT_CROP}
                        onRatio={(ratio) => dispatch({ type: 'ratio', ratio })}
                        onZoom={(zoom) => dispatch({ type: 'crop', patch: { zoom } })}
                        onRotate={() => dispatch({ type: 'rotate' })}
                        onReset={() => dispatch({ type: 'resetCrop' })}
                    />
                    )}
                    {state.step === 3 && (
                    <CaptionPanel
                        caption={state.caption}
                        tagsText={state.tagsText}
                        closeFriendsOnly={state.closeFriendsOnly}
                        commentsDisabled={state.commentsDisabled}
                        problem={detailsProblem}
                        onChange={(patch) => dispatch({ type: 'details', patch })}
                    />
                    )}
                </div>
                )}
            </div>
            </Dialog.Content>
        </Dialog.Portal>
        </Dialog.Root>
    );
}