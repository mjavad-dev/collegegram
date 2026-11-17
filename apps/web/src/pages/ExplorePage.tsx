import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import AppShell from '../components/layout/AppShell';
import ExploreGrid from '../components/explore/ExploreGrid';
import ExploreSearchBar from '../components/explore/ExploreSearchBar';
import ExploreTabs, { parseExploreTab, type ExploreTab } from '../components/explore/ExploreTabs';
import { ListSkeleton, PeopleList, TagList } from '../components/explore/SearchLists';
import { useFetched } from '../hooks/useFetched';
import { fetchExplorePosts, searchPeople, searchTags } from '../lib/explore';

const DEBOUNCE_MS = 300;
const SECTION_LIMIT_ALL = 5;
const SECTION_LIMIT_SINGLE = 20;

type Fetched<T> = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  data: T[] | null;
  retry: () => void;
};

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="mb-[12px] text-input font-bold text-ink">{children}</h2>;
}

function Results<T>({
  res,
  render,
  emptyText,
}: {
  res: Fetched<T>;
  render: (items: T[]) => ReactNode;
  emptyText: string;
}) {
  if (res.status === 'idle' || res.status === 'loading') return <ListSkeleton />;

  if (res.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-[8px] py-[32px] text-center">
        <p className="text-sub text-muted">جست‌وجو انجام نشد.</p>
        <button type="button" onClick={res.retry} className="cursor-pointer text-label font-bold text-primary">
          ادامه
        </button>
      </div>
    );
  }

  if (!res.data || res.data.length === 0) {
    return <p className="py-[32px] text-center text-sub text-muted">{emptyText}</p>;
  }

  return <>{render(res.data)}</>;
}

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = (searchParams.get('q') ?? '').trim();
  const tab = parseExploreTab(searchParams.get('tab'));

  const [text, setText] = useState(urlQ);
  const textRef = useRef(text);
  textRef.current = text;

  const patchParams = useCallback(
    (patch: { q?: string; tab?: ExploreTab }) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (patch.q !== undefined) {
            if (patch.q) next.set('q', patch.q);
            else next.delete('q');
          }
          if (patch.tab !== undefined) {
            if (patch.tab === 'all') next.delete('tab');
            else next.set('tab', patch.tab);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // متن تایپ‌شده با debounce وارد URL می‌شود (با ریفرش و دکمه back حفظ می‌شود)
  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === urlQ) return;
    const timer = window.setTimeout(() => patchParams({ q: trimmed }), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [text, urlQ, patchParams]);

  // تغییر URL از بیرون (مثلاً back) → فیلد ورودی هم هماهنگ شود
  useEffect(() => {
    if (urlQ !== textRef.current.trim()) setText(urlQ);
  }, [urlQ]);

  const hasQuery = urlQ.length > 0;
  const limit = tab === 'all' ? SECTION_LIMIT_ALL : SECTION_LIMIT_SINGLE;

  const people = useFetched(
    (signal) => searchPeople(urlQ, signal, limit),
    `people:${urlQ}:${limit}`,
    hasQuery && tab !== 'tags',
  );
  // بدون متن جست‌وجو، تب هشتگ‌ها = هشتگ‌های پرطرفدار
  const tagResults = useFetched(
    (signal) => searchTags(urlQ, signal, limit),
    `tags:${urlQ}:${limit}`,
    tab === 'tags' || (hasQuery && tab === 'all'),
  );

  let body: ReactNode;

  if (!hasQuery && tab !== 'tags') {
    body = (
      <>
        <Heading>برای کشف</Heading>
        <ExploreGrid fetchPage={fetchExplorePosts} listKey="explore" />
      </>
    );
  } else if (tab === 'tags') {
    body = (
      <>
        {!hasQuery && <Heading>هشتگ‌های پرطرفدار</Heading>}
        <Results res={tagResults} render={(tags) => <TagList tags={tags} />} emptyText="هشتگی پیدا نشد." />
      </>
    );
  } else if (tab === 'people') {
    body = <Results res={people} render={(users) => <PeopleList users={users} />} emptyText="کسی پیدا نشد." />;
  } else {
    const peopleEmpty = people.status === 'ready' && !people.data?.length;
    const tagsEmpty = tagResults.status === 'ready' && !tagResults.data?.length;

    body =
      peopleEmpty && tagsEmpty ? (
        <p className="py-[32px] text-center text-sub text-muted">نتیجه‌ای پیدا نشد.</p>
      ) : (
        <div className="flex flex-col gap-[24px]">
          {!peopleEmpty && (
            <section>
              <Heading>افراد</Heading>
              <Results res={people} render={(users) => <PeopleList users={users} />} emptyText="" />
            </section>
          )}
          {!tagsEmpty && (
            <section>
              <Heading>هشتگ‌ها</Heading>
              <Results res={tagResults} render={(tags) => <TagList tags={tags} />} emptyText="" />
            </section>
          )}
        </div>
      );
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-[16px]">
        <ExploreSearchBar value={text} onChange={setText} />
        <div>
          <ExploreTabs value={tab} onChange={(next) => patchParams({ tab: next })} />
        </div>
        <div>{body}</div>
      </div>
    </AppShell>
  );
}
