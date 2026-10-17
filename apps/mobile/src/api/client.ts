import type {
  BookDetailDto, BudgetEntryDto, CreateBookPayload, UpdateBookPayload, BudgetEntryPayload, CreateLanguageProfilePayload, CreateSportSessionPayload,
  CreateMockExamInput, DashboardSummaryDto, ExamSubject, ExamSummaryResponse, IslamSummaryDto, MockExamDto,
  ExamAnalyticsResponse, LanguageProfileDto, LibrarySummaryDto, PrayerTrackingDayDto, QuranReadingProgressDayDto, QuranReadingProgressDto, QuranReadingStartDto,
  RecordQuranReadingPayload, RecordReadingSessionPayload,
  SportsAnalyticsResponse, SportsCalendarResponse, SportSessionDto, SportsSummaryDto, UpsertPrayerTrackingPayload,
  UserModulesResponse,
} from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const apiBaseUrl = configuredBaseUrl?.replace(/\/$/, "");

/** API bazı enum alanlarını metin olarak döndürür; web istemcisiyle aynı sayısal değerlere çevrilir. */
function enumValue(value: number | string, names: Record<string, number>): number {
  return typeof value === "number" ? value : (names[value.toLowerCase()] ?? Number(value));
}

function normalizeBook(book: BookDetailDto): BookDetailDto {
  return { ...book, status: enumValue(book.status, { planned: 1, reading: 2, done: 3, paused: 4 }) };
}

function normalizeBudgetEntry(entry: BudgetEntryDto): BudgetEntryDto {
  return {
    ...entry,
    scope: enumValue(entry.scope, { personal: 1, household: 2 }),
    type: enumValue(entry.type, { income: 1, expense: 2 }),
  };
}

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

  // Silme gibi uç noktalar 204 No Content döner; gövde yoksa JSON ayrıştırılmaz.
  if (response.status === 204 || response.headers.get("content-length") === "0") return undefined as T;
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
  getMockExams(examType: string): Promise<{ data: MockExamDto[] }> {
    return request(`/api/v1/exams/${examType}/mock-exams`);
  },
  createMockExam(payload: CreateMockExamInput): Promise<{ data: MockExamDto }> {
    return request("/api/v1/exams/mock-exams", { method: "POST", body: JSON.stringify(payload) });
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
    notes?: string;
    /** Geçmiş güne kayıt (ISO); verilmezse sunucu şimdiki zamanı kullanır. */
    sessionDate?: string;
  }): Promise<{ data: StudySession }> {
    return request("/api/v1/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  /** Sınav ve dil oturumunu siler (diğer modüllerin oturumları kendi uç noktalarından silinir). */
  deleteExamSession(id: string): Promise<void> {
    return request(`/api/v1/sessions/${id}`, { method: "DELETE" });
  },
  async getLibrarySummary(): Promise<{ data: LibrarySummaryDto }> {
    const response = await request<{ data: LibrarySummaryDto }>("/api/v1/books");
    return { data: { ...response.data, books: response.data.books.map(normalizeBook) } };
  },
  async recordReadingSession(bookId: string, payload: RecordReadingSessionPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>(`/api/v1/books/${bookId}/sessions`, { method: "POST", body: JSON.stringify(payload) });
    return { data: normalizeBook(response.data) };
  },
  async createBook(payload: CreateBookPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>("/api/v1/books", { method: "POST", body: JSON.stringify(payload) });
    return { data: normalizeBook(response.data) };
  },
  async updateBook(bookId: string, payload: UpdateBookPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>(`/api/v1/books/${bookId}`, { method: "PUT", body: JSON.stringify(payload) });
    return { data: normalizeBook(response.data) };
  },
  getSportsSummary(): Promise<{ data: SportsSummaryDto }> { return request("/api/v1/sports"); },
  getSportsCalendar(year: number, month: number): Promise<{ data: SportsCalendarResponse }> {
    return request(`/api/v1/sports/calendar?year=${year}&month=${month}`);
  },
  getSportsAnalytics(timeframe: "daily" | "weekly" | "monthly" | "yearly"): Promise<{ data: SportsAnalyticsResponse }> {
    return request(`/api/v1/sports/analytics?timeframe=${timeframe}`);
  },
  recordSportSession(payload: CreateSportSessionPayload): Promise<{ data: SportSessionDto }> {
    return request("/api/v1/sports/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  deleteSportSession(sessionId: string): Promise<unknown> {
    return request(`/api/v1/sports/sessions/${sessionId}`, { method: "DELETE" });
  },
  getLanguageProfiles(): Promise<{ data: LanguageProfileDto[] }> { return request("/api/v1/languages/profiles"); },
  createLanguageProfile(payload: CreateLanguageProfilePayload): Promise<{ data: LanguageProfileDto }> {
    return request("/api/v1/languages/profiles", { method: "POST", body: JSON.stringify(payload) });
  },
  updateLanguageLevel(languageCode: string, currentLevel: string): Promise<unknown> {
    return request(`/api/v1/languages/profiles/${encodeURIComponent(languageCode)}`, { method: "PUT", body: JSON.stringify({ currentLevel }) });
  },
  deleteLanguageProfile(languageCode: string): Promise<void> {
    return request(`/api/v1/languages/profiles/${encodeURIComponent(languageCode)}`, { method: "DELETE" });
  },
  recordLanguageSession(
    languageCode: string,
    durationMinutes: number,
    activityType: string,
    notes?: string,
    sessionDate?: string
  ): Promise<{ data?: { id: string } }> {
    return request(`/api/v1/languages/${encodeURIComponent(languageCode)}/sessions`, {
      method: "POST",
      body: JSON.stringify({ durationMinutes, activityType, ...(notes ? { notes } : {}), ...(sessionDate ? { sessionDate } : {}) }),
    });
  },
  getIslamSummary(): Promise<{ data: IslamSummaryDto }> { return request("/api/v1/islam/summary"); },
  getPrayerTracking(from: string, to: string): Promise<{ data: PrayerTrackingDayDto[] }> {
    return request(`/api/v1/islam/prayer-tracking?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  },
  savePrayerTracking(payload: UpsertPrayerTrackingPayload): Promise<{ data: PrayerTrackingDayDto }> {
    return request("/api/v1/islam/prayer-tracking", { method: "PUT", body: JSON.stringify(payload) });
  },
  getQuranReading(from: string, to: string): Promise<{ data: QuranReadingProgressDayDto[] }> {
    const query = new URLSearchParams({ from, to });
    return request(`/api/v1/islam/quran-reading?${query.toString()}`);
  },
  getQuranProgress(): Promise<{ data: QuranReadingProgressDto }> {
    return request("/api/v1/islam/quran-reading/progress");
  },
  getQuranStart(date: string): Promise<{ data: QuranReadingStartDto }> {
    return request(`/api/v1/islam/quran-reading/start?date=${encodeURIComponent(date)}`);
  },
  recordQuranReading(payload: RecordQuranReadingPayload): Promise<{ data: QuranReadingProgressDayDto }> {
    return request("/api/v1/islam/quran-reading", { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteQuranReading(id: string): Promise<void> {
    return request(`/api/v1/islam/quran-reading/${id}`, { method: "DELETE" });
  },
  async getBudgetEntries(scope: number, from: string, to: string): Promise<{ data: BudgetEntryDto[] }> {
    const query = new URLSearchParams({ scope: String(scope), from, to });
    const response = await request<{ data: BudgetEntryDto[] }>(`/api/v1/budget/entries?${query.toString()}`);
    return { data: response.data.map(normalizeBudgetEntry) };
  },
  async createBudgetEntry(payload: BudgetEntryPayload): Promise<{ data: BudgetEntryDto }> {
    const response = await request<{ data: BudgetEntryDto }>("/api/v1/budget/entries", { method: "POST", body: JSON.stringify(payload) });
    return { data: normalizeBudgetEntry(response.data) };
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
