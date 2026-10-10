import { z } from "zod"

// ─── StudySession ─────────────────────────────────────────────
export const StudySessionSchema = z.object({
  moduleType: z.enum(["exam", "library", "sports", "islam", "language", "tech"]),
  subjectId: z.string().min(1, "Konu ID zorunlu"),
  subjectName: z.string().min(1, "Konu adı zorunlu"),
  durationMinutes: z.number().int().min(1, "Süre en az 1 dakika olmalı").max(720),
  correctCount: z.number().int().min(0).optional(),
  incorrectCount: z.number().int().min(0).optional(),
  totalCount: z.number().int().min(0).optional(),
  notes: z.string().max(2000).optional(),
  metadata: z.record(z.unknown()).optional(),
}).refine(
  (data) => {
    if (data.correctCount !== undefined && data.totalCount === undefined) return false
    if (data.totalCount !== undefined && data.correctCount === undefined) return false
    if (data.correctCount !== undefined && data.totalCount !== undefined) {
      return data.correctCount <= data.totalCount
    }
    return true
  },
  { message: "Doğru sayısı toplam sayıdan fazla olamaz" }
)

export type StudySessionInput = z.infer<typeof StudySessionSchema>

// ─── Goal ─────────────────────────────────────────────────────
export const GoalSchema = z.object({
  moduleType: z.enum(["exam", "library", "sports", "islam", "language", "tech"]),
  label: z.string().min(1).max(100),
  targetMinutes: z.number().int().min(1).max(10000),
  period: z.enum(["daily", "weekly", "monthly"]),
  deadline: z.coerce.date(),
})

export type GoalInput = z.infer<typeof GoalSchema>

// ─── Book ─────────────────────────────────────────────────────
export const BookSchema = z.object({
  title: z.string().min(1, "Kitap adı zorunlu").max(300),
  author: z.string().max(200).optional(),
  isbn: z.string().regex(/^\d{10}(\d{3})?$/, "Geçersiz ISBN").optional(),
  category: z.string().max(100).optional(),
  totalPages: z.number().int().min(1).max(10000).optional(),
  currentPage: z.number().int().min(0).optional(),
  status: z.enum(["planned", "reading", "done", "paused"]),
  rating: z.number().min(1).max(5).optional(),
  summary: z.string().max(5000).optional(),
})

export type BookInput = z.infer<typeof BookSchema>

// ─── Sport ────────────────────────────────────────────────────
export const SportSessionSchema = z.object({
  branch: z.string().min(1).max(100),
  durationMinutes: z.number().int().min(1).max(720),
  distance: z.number().min(0).max(1000).optional(),
  caloriesBurned: z.number().int().min(0).optional(),
  notes: z.string().max(1000).optional(),
  sessionDate: z.coerce.date(),
})

export type SportSessionInput = z.infer<typeof SportSessionSchema>

// ─── Vocabulary ───────────────────────────────────────────────
export const VocabularySchema = z.object({
  language: z.string().min(2).max(30),
  word: z.string().min(1).max(200),
  meaning: z.string().min(1).max(1000),
  exampleSentence: z.string().max(500).optional(),
  phonetic: z.string().max(100).optional(),
})

export type VocabularyInput = z.infer<typeof VocabularySchema>

// ─── Flashcard Review ─────────────────────────────────────────
export const FlashcardReviewSchema = z.object({
  cardId: z.string().min(1),
  result: z.enum(["easy", "good", "hard", "again"]),
})

export type FlashcardReviewInput = z.infer<typeof FlashcardReviewSchema>
