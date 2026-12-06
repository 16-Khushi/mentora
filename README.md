<p align="center">
  <img src="public/brand/mentora-mark.png" alt="Mentora" width="96" height="96" />
</p>

<h1 align="center">Mentora</h1>

<p align="center">
  <strong>Turn any YouTube video or playlist into a course you actually finish.</strong><br />
  Built for <a href="https://slayy-hacks.devpost.com/">Slayy Hacks</a>.
</p>

<p align="center">
  <a href="https://www.mentora.study">Live app</a> ·
  <a href="DEMO_VIDEO_URL">Demo video</a> ·
  <a href="https://slayy-hacks.devpost.com/">Slayy Hacks on Devpost</a>
</p>

---

## The problem

The best free teaching on the internet is on YouTube: 3-hour bootcamps, 40-video playlists,
university lectures. Almost nobody finishes them. A long video has no structure, no way to check
you understood, no idea what you already know, and no plan that fits the 30 minutes you have
today.

## What Mentora does

Paste a YouTube link. A minute or two later (about 10 for a 20-hour playlist) you have a real
course:

- **Lessons of 8 to 15 minutes**, cut on topic boundaries, each playing the exact stretch of the
  original video in YouTube's own player (creators keep every view).
- **Study notes for every lesson**: overview, sections of short bullets, key terms, takeaways,
  with code blocks and maths.
- **A quiz after every lesson.** Get one wrong and **Replay the moment** jumps the video to the
  second it was taught.
- **A placement test** that skips the lessons you already know and tells you how many hours it
  saved you.
- **A daily plan** sized to your minutes per day, a streak, and a Today page that says what to
  watch next.
- **A shared library.** Every course is built once and is free for everyone in Community. The next
  learner who pastes the same link starts instantly, with no AI cost.

Courses can be up to **20 hours** long: a single video or a playlist of up to 150 videos.

## How NVIDIA Nemotron is used

All of the course writing runs on **NVIDIA Nemotron** models through the **Nebius Token Factory**
(OpenAI-compatible API, plain `fetch`, no SDK).

| Job | Models, in fallback order | Output |
|---|---|---|
| Plan the lessons | Nemotron 3 Ultra → 3.5 Super | Lesson titles, summaries and start times (strict JSON schema) |
| Write each lesson | Nemotron 3 Ultra → 3.5 Super → 3.5 Lightning | Structured notes + 4–5 quiz questions with replay timestamps |
| Placement test | Nemotron 3 Ultra → 3.5 Super | 10 questions, each tied to the lessons it proves |

What makes it reliable:

- **Thinking mode off** (`enable_thinking: false`): one call takes seconds, not minutes.
- **Windowed planning**: long videos are planned in ~30-minute windows side by side (at most 6 at a
  time), then joined and cleaned as one plan, so titles never drift from their timestamps.
- **Each lesson gets only its own transcript lines**, so lessons are written in parallel, fast
  and cheap.
- **Model output is never trusted as-is**: timestamps are clamped into the video, lesson ids are
  checked, short or broken lessons are rejected, and notes are validated before saving.
- **Retries and fallbacks**: busy errors (429/529) are retried, then the next model in the chain
  takes over.

## How it works

```mermaid
flowchart TD
    A([Learner pastes a YouTube link]) --> B{Course for this link<br/>already exists?}
    B -- "Yes, ready" --> L
    B -- "No, or it failed" --> C[YouTube Data API<br/>titles · durations · chapters · thumbnails]
    C --> D{Captions?<br/>Supadata}
    D -- "None" --> X([Refused up front:<br/>'this video has no captions'])
    D -- "Yes" --> E[(Postgres<br/>course queued)]
    E --> F[[Inngest durable build]]

    subgraph BUILD ["Background build · each box is a retryable step · live on the build screen"]
        direction TB
        F --> G[Captions for every video<br/>one step per video]
        G --> H["Plan the lessons<br/><b>Nemotron 3 Ultra</b><br/>~30-min windows, side by side"]
        H --> I["Write every lesson in parallel<br/><b>Nemotron 3 Ultra → 3.5 Super → 3.5 Lightning</b><br/>notes + 4–5 quiz questions each"]
        I --> J["Placement test<br/><b>Nemotron 3 Ultra</b><br/>10 questions tied to lessons"]
        J --> K[(Course ready<br/>shared with everyone)]
    end

    K --> L[Placement test<br/>skips lessons you already know]
    L --> M[Daily plan<br/>sized to your minutes per day]
    M --> N[Lesson<br/>YouTube player · notes · quiz]
    N -- "Wrong answer" --> O[Replay the moment<br/>video jumps to the second it was taught]
    O --> N
    N --> P[Progress · streak · Today page]

    classDef ai fill:#76B900,stroke:#4a7300,color:#fff
    classDef data fill:#644FB4,stroke:#3f2f80,color:#fff
    classDef stop fill:#f6d5d0,stroke:#c0574a,color:#3a1d18
    class H,I,J ai
    class E,K data
    class X stop
```

<sub>Green: NVIDIA Nemotron on Nebius. Violet: Postgres. If any step fails, Inngest retries it,
then the next model in the chain takes over; a lesson that still fails doesn't stop the course.</sub>

The build is a durable **Inngest** function. Every piece (each video's captions, each plan, each
lesson) is its own step, so a crash resumes where it stopped, a failed lesson doesn't sink the
course, and every step writes a row to a build log that the **live build screen** shows as it
happens. A build that goes quiet is detected and can be restarted with one click.

## Tech stack

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router, server actions), React 19, TypeScript |
| UI | Tailwind CSS 4, shadcn on Base UI, lucide icons |
| Database | Neon Postgres + Drizzle ORM |
| Auth | Auth.js v5 (Google and GitHub), database sessions |
| Background jobs | Inngest |
| AI | NVIDIA Nemotron on Nebius Token Factory |
| Captions | Supadata |
| Video data | YouTube Data API v3 |
| Hosting | Vercel (Singapore), Neon, Inngest Cloud, Vercel Analytics |

## Screens

| Landing | Community |
|---|---|
| ![Mentora landing page: paste a YouTube link and get a course](docs/screenshots/landing.png) | ![Community: every course built on Mentora, with search, filters and sort](docs/screenshots/community.png) |

## Run it locally

You need Node.js 20+, and accounts for Neon, Nebius Token Factory, Supadata, a YouTube Data API key,
and a Google and/or GitHub OAuth app.

```bash
git clone https://github.com/16-Khushi/mentora.git
cd mentora
npm install
cp .env.example .env.local   # fill in the keys; each one is explained in the file
npm run db:migrate           # create the tables in your Neon database
```

Then run the app and the Inngest dev server side by side:

```bash
npm run dev          # http://localhost:3000
npm run inngest:dev  # http://localhost:8288, runs the course builds
```

Sign in, paste a YouTube link with captions, and watch the course build.

Useful scripts: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run db:studio`.

## Project layout

```
src/
  app/            routes only; each page renders a screen from src/modules
  modules/        one folder per screen: page, server actions, queries, components
  components/     shared UI, app sidebar, navbar
  lib/            ai.ts (Nemotron client), course-writer.ts, youtube.ts, transcript.ts, pace.ts …
  inngest/        the durable course build
  db/             Drizzle schema and client
drizzle/          SQL migrations
```

## Team

Built by Khushi Agrawal and Abhishek Singh for Slayy Hacks.
