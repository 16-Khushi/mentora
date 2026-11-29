import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

// The picture shown when a Mentora link is shared (WhatsApp, X, LinkedIn, Slack…).
export const alt = "Mentora: turn any YouTube video into a course you finish"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Literal paths, so the bundler includes just these two files (not the whole project).
const [hero, mark] = await Promise.all([
  readFile(join(process.cwd(), "public/landing/night-hero.jpg"), "base64"),
  readFile(join(process.cwd(), "public/brand/mentora-mark.png"), "base64"),
])

/**
 * The brand fonts as TrueType, only the letters this image uses. Google Fonts serves TTF to a
 * plain server request. If it can't be reached, the image falls back to the default font.
 */
async function font(family: string, text: string, weight = 400) {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`
      )
    ).text()
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/
    )?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

const TITLE = "Turn any YouTube video into a course you finish."
const LINE = "Short lessons · Notes · Quizzes · A daily plan"

export default async function Image() {
  const [knewave, fraunces, nunito] = await Promise.all([
    font("Knewave", "Mentora"),
    font("Fraunces", TITLE, 500),
    font("Nunito", LINE, 700),
  ])
  const fonts = [
    knewave && { name: "Knewave", data: knewave, weight: 400 as const },
    fraunces && { name: "Fraunces", data: fraunces, weight: 500 as const },
    nunito && { name: "Nunito", data: nunito, weight: 700 as const },
  ].filter(Boolean) as {
    name: string
    data: ArrayBuffer
    weight: 400 | 500 | 700
  }[]

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#17112f",
      }}
    >
      {/* The night sky, shifted so Thena on her cloud sits to the right of the card. */}
      <img
        src={`data:image/jpeg;base64,${hero}`}
        alt=""
        style={{
          position: "absolute",
          left: 0,
          top: -100,
          width: 1720,
          height: 737,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 56,
          bottom: 56,
          width: 640,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
          padding: "48px 52px",
          borderRadius: 40,
          backgroundColor: "rgba(255, 246, 240, 0.94)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <img
            src={`data:image/png;base64,${mark}`}
            alt=""
            width={72}
            height={72}
            style={{ borderRadius: 18 }}
          />
          <span
            style={{ fontFamily: "Knewave", fontSize: 64, color: "#644fb4" }}
          >
            Mentora
          </span>
        </div>
        <span
          style={{
            fontFamily: "Fraunces",
            fontSize: 54,
            lineHeight: 1.12,
            color: "#3d2d79",
          }}
        >
          {TITLE}
        </span>
        <span style={{ fontFamily: "Nunito", fontSize: 26, color: "#596b7e" }}>
          {LINE}
        </span>
      </div>
    </div>,
    { ...size, fonts }
  )
}
