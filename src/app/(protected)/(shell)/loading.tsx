// While an app page loads: soft placeholder shapes in the page's layout, so nothing flashes blank.
export default function Loading() {
  const block = "animate-pulse rounded-card bg-lavender/60"
  return (
    <div
      role="status"
      aria-label="Loading"
      className="page-container flex flex-col gap-6 py-6 lg:py-10"
    >
      <div className={`${block} h-56 sm:h-72`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${block} h-32`} />
        ))}
      </div>
      <div className={`${block} h-40`} />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
