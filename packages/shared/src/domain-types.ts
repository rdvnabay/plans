// ─── Base ────────────────────────────────────────────────────
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── User ────────────────────────────────────────────────────
export interface User extends BaseEntity {
  clerkId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

// ─── Module Types ─────────────────────────────────────────────
export type ModuleType = "exam" | "library" | "sports" | "islam" | "language" | "tech";

// ─── Study Session (Tüm modüllerin ortak birimi) ──────────────
export interface StudySession extends BaseEntity {
  userId: string;
  moduleType: ModuleType;
  subjectId: string; // konu / kitap / branş ID
  subjectName: string; // denormalized – hızlı okuma için
  durationMinutes: number;
  correctCount?: number; // quiz ise kaç doğru
  incorrectCount?: number; // quiz ise kaç yanlış
  emptyCount?: number; // quiz ise kaç boş
  totalCount?: number; // quiz ise kaç soru
  startPage?: number | null;
  endPage?: number | null;
  readingCycleNumber?: number | null;
  notes?: string;
  metadata?: Record<string, unknown>; // modül özelinde ek bilgi
  planBlockId?: string | null; // karşılanan günlük plan bloğu
}

// ─── Subject Progress (Konu bazlı istatistik özeti) ───────────
export interface SubjectProgress extends BaseEntity {
  userId: string;
  moduleType: ModuleType;
  subjectId: string;
  subjectName: string;
  totalMinutes: number;
  sessionCount: number;
  correctCount: number;
  totalCount: number;
  lastStudiedAt: Date;
  masteryScore: number; // 0-100, hesaplanmış
  nextReviewAt?: Date; // Spaced repetition için
}

// ─── Goal ────────────────────────────────────────────────────
export type GoalPeriod = "daily" | "weekly" | "monthly";

export interface Goal extends BaseEntity {
  userId: string;
  moduleType: ModuleType;
  label: string;
  targetMinutes: number;
  currentMinutes: number;
  period: GoalPeriod;
  deadline: Date;
  isActive: boolean;
}

// ─── Stats ───────────────────────────────────────────────────
export interface DailyStats {
  date: string; // ISO date string YYYY-MM-DD
  totalMinutes: number;
  sessionCount: number;
  moduleBreakdown: Partial<Record<ModuleType, number>>;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  days: DailyStats[];
  totalMinutes: number;
  streak: number;
  topModule: ModuleType | null;
}

// ─── Book ─────────────────────────────────────────────────────
export type BookStatus = "planned" | "reading" | "done" | "paused";

export interface Book extends BaseEntity {
  userId: string;
  title: string;
  author?: string;
  isbn?: string;
  coverUrl?: string;
  category?: string;
  totalPages?: number;
  currentPage?: number;
  status: BookStatus;
  rating?: number; // 1-5
  summary?: string;
}

// ─── Exam ─────────────────────────────────────────────────────
export type ExamType = "tyt" | "ayt" | "kpss" | "custom";

export interface ExamSubject extends BaseEntity {
  examType: ExamType;
  name: string;
  order: number;
}

export interface ExamTopic extends BaseEntity {
  subjectId: string;
  name: string;
  order: number;
}

// ─── Sport ───────────────────────────────────────────────────
export interface SportSession extends BaseEntity {
  userId: string;
  branch: string;
  durationMinutes: number;
  distance?: number; // km
  caloriesBurned?: number;
  notes?: string;
  sessionDate: Date;
}

export interface PersonalRecord extends BaseEntity {
  userId: string;
  branch: string;
  metric: string; // 'distance_km', 'duration_min', vb.
  value: number;
  achievedAt: Date;
}

// ─── Vocabulary (Language) ────────────────────────────────────
export type ReviewResult = "easy" | "good" | "hard" | "again";

export interface VocabularyCard extends BaseEntity {
  userId: string;
  language: string;
  word: string;
  meaning: string;
  exampleSentence?: string;
  phonetic?: string;
  easinessFactor: number; // SM-2 algoritması
  interval: number; // gün cinsinden
  repetitions: number;
  dueAt: Date;
}

// ─── Tech ────────────────────────────────────────────────────
export type TechTopicStatus = "planned" | "learning" | "done";

export interface TechTopic extends BaseEntity {
  phaseId: string;
  name: string;
  status: TechTopicStatus;
  order: number;
  resources: TechResource[];
}

export interface TechResource extends BaseEntity {
  topicId: string;
  title: string;
  url?: string;
  type: "article" | "video" | "course" | "book";
  isCompleted: boolean;
}

// ─── API Response wrappers ────────────────────────────────────
export interface ApiSuccess<T> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface ApiError {
  error: string;
  code: string;
  message: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
