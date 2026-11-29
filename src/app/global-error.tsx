"use client"

// Last resort, when the root layout itself fails. It replaces the whole document, so it can't
// use the app's styles or fonts: plain inline styles in Mentora's colours.
export default function GlobalError({
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#fff6f0",
          color: "#3d2d79",
          fontFamily: "Georgia, serif",
          textAlign: "center",
          padding: 24,
        }}
      >
        <title>Something went wrong · Mentora</title>
        <div>
          <h1 style={{ fontWeight: 500, fontSize: 32, margin: "0 0 8px" }}>
            Something went wrong
          </h1>
          <p
            style={{
              color: "#2e455d",
              fontFamily: "system-ui, sans-serif",
              margin: "0 0 20px",
            }}
          >
            Mentora couldn&apos;t load. Please try again.
          </p>
          <button
            onClick={() => retry()}
            style={{
              background: "#3d2d79",
              color: "#fff",
              border: 0,
              borderRadius: 12,
              padding: "12px 22px",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
