/** Placeholder with the same shape as JobCard, so the list doesn't jump when data arrives. */
export function JobCardSkeleton() {
  return (
    <li aria-hidden="true">
      <div className="glass flex flex-col overflow-hidden rounded-2xl sm:flex-row">
        <div className="skeleton h-40 shrink-0 sm:h-auto sm:min-h-44 sm:w-56" />
        <div className="flex-1 space-y-3 p-5">
          <div className="flex gap-2">
            <div className="skeleton h-6 w-20 rounded-full" />
            <div className="skeleton h-6 w-24 rounded-full" />
          </div>
          <div className="skeleton h-6 w-2/3 rounded-lg" />
          <div className="skeleton h-4 w-1/3 rounded-lg" />
          <div className="skeleton h-4 w-full rounded-lg" />
          <div className="skeleton h-4 w-4/5 rounded-lg" />
        </div>
      </div>
    </li>
  );
}
