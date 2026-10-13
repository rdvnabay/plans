import type {
  BookDetailDto, BudgetEntryDto, BudgetEntryPayload, CreateLanguageProfilePayload, CreateSportSessionPayload,
  CreateVocabularyCardPayload, DashboardSummaryDto, ExamSubject, ExamSummaryResponse, IslamSummaryDto,
  ExamAnalyticsResponse, LanguageProfileDto, LibrarySummaryDto, PrayerTrackingDayDto, RecordReadingSessionPayload,
  SportsAnalyticsResponse, SportsCalendarResponse, SportsSummaryDto, UpsertPrayerTrackingPayload,
  UserModulesResponse, VocabularyCardDto,
} from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const apiBaseUrl = configuredBaseUrl?.replace(/\/$/, "");

export class MobileApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "MobileApiError";
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!apiBaseUrl) {
    throw new MobileApiError("API adresi ayarlanmamış. apps/mobile/.env dosyasını kontrol edin.");
  }

  let response: Response;
  try {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    headers.set("X-PersonalHub-Guest", "true");
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new MobileApiError("Sunucuya ulaşılamadı. Telefon ve bilgisayarın aynı ağda olduğunu kontrol edin.");
  }

  if (!response.ok) {
    const message = response.status === 401
      ? "Misafir oturumu başlatılamadı. API misafir erişimini kontrol edin."
      : `Sunucu isteği tamamlayamadı (${response.status}).`;
    throw new MobileApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export const mobileApi = {
  getDashboardSummary(): Promise<{ data: DashboardSummaryDto }> {
    return request("/api/v1/dashboard/summary");
  },
  getExamCurriculum(examType: string): Promise<{ data: ExamSubject[] }> {
    return request(`/api/v1/exams/${examType}/curriculum`);
  },
  getExamSummary(examType: string): Promise<{ data: ExamSummaryResponse }> {
    return request(`/api/v1/exams/${examType}/summary`);
  },
  getExamAnalytics(examType: string, timeframe: "daily" | "weekly" | "monthly" | "yearly" = "weekly"): Promise<{ data: ExamAnalyticsResponse }> {
    return request(`/api/v1/exams/${examType}/analytics?timeframe=${timeframe}`);
  },
  getStudySessions(): Promise<{ data: StudySession[] }> { return request("/api/v1/sessions"); },
  createExamSession(payload: {
    moduleType: "exam";
    subjectId: string;
    subjectName: string;
    durationMinutes: number;
    correctCount: number;
    incorrectCount: number;
    emptyCount: number;
    totalCount: number;
  }): Promise<unknown> {
    return request("/api/v1/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  getLibrarySummary(): Promise<{ data: LibrarySummaryDto }> {
    return request("/api/v1/books");
  },
  recordReadingSession(bookId: string, payload: RecordReadingSessionPayload): Promise<{ data: BookDetailDto }> {
    return request(`/api/v1/books/${bookId}/sessions`, { method: "POST", body: JSON.stringify(payload) });
  },
  getSportsSummary(): Promise<{ data: SportsSummaryDto }> { return request("/api/v1/sports"); },
  getSportsCalendar(year: number, month: number): Promise<{ data: SportsCalendarResponse }> {
    return request(`/api/v1/sports/calendar?year=${year}&month=${month}`);
  },
  getSportsAnalytics(timeframe: "daily" | "weekly" | "monthly" | "yearly"): Promise<{ data: SportsAnalyticsResponse }> {
    return request(`/api/v1/sports/analytics?timeframe=${timeframe}`);
  },
  recordSportSession(payload: CreateSportSessionPayload): Promise<{ data: unknown }> {
    return request("/api/v1/sports/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  getLanguageProfiles(): Promise<{ data: LanguageProfileDto[] }> { return request("/api/v1/languages/profiles"); },
  createLanguageProfile(payload: CreateLanguageProfilePayload): Promise<{ data: LanguageProfileDto }> {
    return request("/api/v1/languages/profiles", { method: "POST", body: JSON.stringify(payload) });
  },
  getLanguageCards(languageCode: string): Promise<{ data: VocabularyCardDto[] }> {
    return request(`/api/v1/languages/${encodeURIComponent(languageCode)}/cards?dueOnly=false`);
  },
  createVocabularyCard(payload: CreateVocabularyCardPayload): Promise<{ data: VocabularyCardDto }> {
    return request("/api/v1/languages/cards", { method: "POST", body: JSON.stringify(payload) });
  },
  reviewVocabularyCard(cardId: string, result: number): Promise<{ data: VocabularyCardDto }> {
    return request(`/api/v1/languages/cards/${cardId}/review`, { method: "POST", body: JSON.stringify({ result }) });
  },
  recordLanguageSession(languageCode: string, durationMinutes: number, activityType: string): Promise<unknown> {
    return request(`/api/v1/languages/${encodeURIComponent(languageCode)}/sessions`, {
      method: "POST", body: JSON.stringify({ durationMinutes, activityType }),
    });
  },
  getIslamSummary(): Promise<{ data: IslamSummaryDto }> { return request("/api/v1/islam/summary"); },
  getPrayerTracking(from: string, to: string): Promise<{ data: PrayerTrackingDayDto[] }> {
    return request(`/api/v1/islam/prayer-tracking?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  },
  savePrayerTracking(payload: UpsertPrayerTrackingPayload): Promise<{ data: PrayerTrackingDayDto }> {
    return request("/api/v1/islam/prayer-tracking", { method: "PUT", body: JSON.stringify(payload) });
  },
  getBudgetEntries(scope: number, from: string, to: string): Promise<{ data: BudgetEntryDto[] }> {
    const query = new URLSearchParams({ scope: String(scope), from, to });
    return request(`/api/v1/budget/entries?${query.toString()}`);
  },
  createBudgetEntry(payload: BudgetEntryPayload): Promise<{ data: BudgetEntryDto }> {
    return request("/api/v1/budget/entries", { method: "POST", body: JSON.stringify(payload) });
  },
  deleteBudgetEntry(id: string): Promise<void> {
    return request(`/api/v1/budget/entries/${id}`, { method: "DELETE" });
  },
  getUserModules(): Promise<{ data: UserModulesResponse }> { return request("/api/v1/user-modules"); },
  updateUserModules(enabledModuleKeys: string[]): Promise<unknown> {
    return request("/api/v1/user-modules", { method: "PUT", body: JSON.stringify({ enabledModuleKeys }) });
  },
  getUserPreferences(): Promise<{ data: { timeZoneId: string } }> { return request("/api/v1/user-preferences"); },
  updateTimeZone(timeZoneId: string): Promise<{ data: { timeZoneId: string } }> {
    return request("/api/v1/user-preferences/time-zone", { method: "PUT", body: JSON.stringify({ timeZoneId }) });
  },
};
