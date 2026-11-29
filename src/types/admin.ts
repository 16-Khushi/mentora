/** One day in a 30-day chart. `day` is "YYYY-MM-DD" (UTC). */
export type DailyPoint = { day: string; n: number }

export type AdminOverview = {
  learners: number
  learnersThisWeek: number
  /** Learners who watched or finished something in the last 7 days. */
  activeThisWeek: number
  coursesReady: number
  coursesBuilding: number
  coursesFailed: number
  lessonsCompleted: number
  /** Share of quiz answers right, 0–100, or null before anyone took a quiz. */
  quizScore: number | null
  hoursWatched: number
  placementTests: number
}

export type AdminCharts = {
  signups: DailyPoint[]
  completions: DailyPoint[]
  builds: DailyPoint[]
}

export type AdminCourseRow = {
  slug: string
  title: string
  status: "queued" | "reading" | "building" | "ready" | "failed"
  lessons: number
  learners: number
  completions: number
  createdAt: Date
  error: string | null
}

export type AdminLearnerRow = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  joinedAt: Date
  courses: number
  lessonsDone: number
  lastActive: Date | null
}
