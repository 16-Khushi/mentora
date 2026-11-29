// While Community loads: placeholder cards in its grid, so nothing flashes blank.
export default function Loading() {
  const block = "animate-pulse rounded-card bg-lavender/60"
  return (
    <div
      role="status"
      aria-label="Loading"
      className="page-container flex flex-col gap-6 py-8 lg:py-12"
    >
      <div className={`${block} h-24 max-w-xl`} />
      <div className={`${block} h-12 rounded-full`} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${block} h-72`} />
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}
