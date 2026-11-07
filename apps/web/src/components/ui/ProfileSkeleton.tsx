
export default function ProfileSkeleton() {
  return (
    <section dir="rtl" className="w-full max-w-[696px]">
      {/* Column */}
      <div className="flex w-full flex-col gap-6">

        {/* Header Skeleton */}
        <div className="flex h-16 w-full items-center">

          {/* Identity */}
          <div className="flex h-16 w-full items-center gap-3 px-4 py-[10px]">

            {/* Avatar */}
            <div className="size-11 shrink-0 animate-pulse rounded-full bg-[#EFEDE8]" />

            {/* Lines */}
            <div className="flex h-[30px] w-40 flex-col gap-2">
              {/* I1 */}
              <div className="h-3 w-40 animate-pulse rounded-md bg-[#EFEDE8]" />

              {/* I2 */}
              <div className="h-[10px] w-[100px] animate-pulse rounded-md bg-[#EBE9E4]" />
            </div>

            {/* Spacer */}
            <div className="h-11 flex-1" />

          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-3 gap-2">

          {/* Tiles */}
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="aspect-square w-full animate-pulse rounded-[4px] bg-[#F8F7F4]"
            />
          ))}

        </div>
      </div>
    </section>
  );
}
