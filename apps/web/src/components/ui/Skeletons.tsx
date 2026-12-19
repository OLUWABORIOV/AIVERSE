export function DashboardSkeleton() {
  return (
    <div className="min-h-[calc(100vh-68px)] bg-bg pb-24">
      <div className="border-b border-stone bg-white/80">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-[5vw] py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="skeleton h-9 w-28 rounded-full" />
            <div className="skeleton h-9 w-24 rounded-lg" />
          </div>
          <div className="skeleton h-9 w-36 rounded-lg" />
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] space-y-6 px-[5vw] pt-7 md:px-6">
        {/* Greeting + Left Avatar Skeleton */}
        <div className="glass-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="skeleton h-16 w-16 shrink-0 rounded-full" />
            <div className="space-y-2.5">
              <div className="skeleton h-6 w-52" />
              <div className="skeleton h-4 w-64 max-w-[60vw]" />
            </div>
          </div>
          <div className="skeleton h-11 w-44 rounded-lg" />
        </div>

        {/* Stats Row Skeleton */}
        <div className="grid grid-cols-3 gap-3 md:gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-panel space-y-2 p-4 md:p-5">
              <div className="skeleton h-3 w-16" />
              <div className="skeleton h-7 w-12" />
            </div>
          ))}
        </div>

        {/* Two Column Cards Skeleton */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-card space-y-4 p-6 lg:col-span-7">
            <div className="skeleton h-6 w-48" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 border-t border-line pt-4">
                <div className="flex items-center gap-3.5">
                  <div className="skeleton h-14 w-20 shrink-0 rounded-lg" />
                  <div className="space-y-2">
                    <div className="skeleton h-4 w-44 max-w-[42vw]" />
                    <div className="skeleton h-3 w-28" />
                  </div>
                </div>
                <div className="skeleton h-10 w-16 rounded-lg" />
              </div>
            ))}
          </div>

          <div className="glass-card space-y-4 p-6 lg:col-span-5">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-6 w-52" />
            {[1, 2].map((i) => (
              <div key={i} className="space-y-2.5 rounded-xl border border-line bg-white/60 p-4">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-10 w-36 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="glass-card flex flex-col overflow-hidden">
      <div className="skeleton aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-6">
        <div className="flex justify-between">
          <div className="skeleton h-3 w-20" />
          <div className="skeleton h-3 w-16" />
        </div>
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
      <div className="flex items-center justify-between border-t border-line px-6 py-4">
        <div className="skeleton h-6 w-20" />
        <div className="skeleton h-10 w-24 rounded-lg" />
      </div>
    </div>
  );
}

export function CoursePlayerSkeleton() {
  return (
    <div className="min-h-[calc(100vh-68px)] bg-bg pb-24">
      <div className="border-b border-stone bg-white/80">
        <div className="mx-auto max-w-[1200px] space-y-3 px-[5vw] py-7 md:px-6">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-8 w-80 max-w-[85vw]" />
        </div>
      </div>
      <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-8 md:px-6 lg:grid-cols-12">
        <div className="glass-card space-y-3 p-5 lg:col-span-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-16 w-full rounded-xl" />
          ))}
        </div>
        <div className="glass-card space-y-4 p-5 lg:col-span-6">
          <div className="skeleton aspect-video w-full rounded-xl" />
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-full" />
        </div>
        <div className="glass-card space-y-3 p-5 lg:col-span-3">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-20 w-full rounded-xl" />
          <div className="skeleton h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
