import type { ModuleType } from "../types"

export const MODULE_LABELS: Record<ModuleType, string> = {
  exam: "Sınav Hazırlık",
  library: "Kitap Rafı",
  sports: "Spor Takibi",
  islam: "İslami Gelişim",
  language: "Dil Öğrenme",
  tech: "Yazılım & YZ",
}

export const MODULE_COLORS: Record<ModuleType, string> = {
  exam: "#f59e0b",
  library: "#6366f1",
  sports: "#10b981",
  islam: "#ec4899",
  language: "#8b5cf6",
  tech: "#14b8a6",
}

export const SPORT_BRANCHES = [
  "Koşu", "Yüzme", "Futbol", "Basketbol",
  "Fitness", "Bisiklet", "Yoga", "Dövüş Sanatları", "Diğer",
] as const

export const EXAM_TYPES = ["tyt", "ayt", "kpss"] as const

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "İngilizce", flag: "🇬🇧" },
  { code: "ar", label: "Arapça",    flag: "🇸🇦" },
  { code: "de", label: "Almanca",   flag: "🇩🇪" },
] as const

export const GOAL_PERIODS = ["daily", "weekly", "monthly"] as const

export const MASTERY_LEVELS = {
  beginner:     { min: 0,  max: 29,  label: "Başlangıç", color: "#ef4444" },
  developing:   { min: 30, max: 49,  label: "Gelişiyor",  color: "#f59e0b" },
  intermediate: { min: 50, max: 69,  label: "Orta",       color: "#3b82f6" },
  advanced:     { min: 70, max: 89,  label: "İleri",      color: "#10b981" },
  mastered:     { min: 90, max: 100, label: "Ustalaştı",  color: "#8b5cf6" },
} as const
