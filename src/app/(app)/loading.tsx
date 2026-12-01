export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-10 lg:py-12" aria-busy="true">
      <div className="skeleton h-9 w-56 rounded-xl" />
      <div className="skeleton h-4 w-80 max-w-full rounded-lg" />
      <div className="skeleton h-40 w-full rounded-2xl" />
    </div>
  );
}
