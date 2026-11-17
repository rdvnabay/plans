import type {
  BookDetailDto,
  BudgetEntryDto,
  CreateBookPayload,
  UpdateBookPayload,
  BudgetEntryPayload,
  CreateLanguageProfilePayload,
  CreateSportSessionPayload,
  CreateExamGoalInput,
  CreateMockExamInput,
  DashboardSummaryDto,
  ExamGoalDto,
  GoalListResponse,
  CreateGoalRequest,
  GoalDto,
  ExamSubject,
  ExamSummaryResponse,
  IslamSummaryDto,
  MockExamDto,
  ExamAnalyticsResponse,
  UpdateExamGoalInput,
  LanguageProfileDto,
  LibrarySummaryDto,
  ListBooksParams,
  PagedBooksDto,
  PrayerTrackingDayDto,
  QuranReadingProgressDayDto,
  QuranReadingProgressDto,
  QuranReadingStartDto,
  RecordQuranReadingPayload,
  RecordReadingSessionPayload,
  SportsAnalyticsResponse,
  SportsCalendarResponse,
  SportsPreferencesDto,
  UpdateSportsPreferencesPayload,
  SportSessionDto,
  SportsSummaryDto,
  UpsertPrayerTrackingPayload,
  AppModulePreference,
  UserModulesResponse,
  CourseDto,
  CourseSettingsDto,
  CourseSlotDto,
  CoursesOverviewDto,
  UpdateCourseSettingsPayload,
  CreateCoursePayload,
  UpdateCoursePayload,
  UpsertCourseSlotPayload,
} from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { authSession, SESSION_EXPIRED_MESSAGE } from "@/auth/session";
import { MobileApiError, NETWORK_ERROR_MESSAGE, readProblemMessage } from "./errors";
import { fetchApi, type ApiResponse } from "./fetchApi";

export { apiBaseUrl } from "./config";
export { MobileApiError } from "./errors";

export type CurrentUserDto = {
  id: string;
  email: string | null;
  emailConfirmed: boolean;
  roles: string[];
  hasPassword: boolean;
  providers: string[];
};
export type UpdateSportSessionPayload = {
  branch: string;
  durationMinutes: number;
  distanceKm: number | null;
  caloriesBurned: number | null;
  notes: string | null;
  sessionDate?: string | null;
};
export type AuthOptionsDto = { googleEnabled: boolean; passwordEnabled: boolean };

/** Plan içeriği (günlük etkinlik ve tekrarlayan plan ortak alanları); saatsiz planda start/end boş. */
export type PlanContentPayload = {
  title: string;
  type: "study" | "reading" | "sport" | "language" | "worship" | "work" | "break" | "other";
  start?: string | null;
  end?: string | null;
  note?: string | null;
  sourceRecordId?: string | null;
  sourceModuleKey?: string | null;
  sourceLabel?: string | null;
  examType?: string | null;
  targetUnit?: "pages" | "questions" | "words" | null;
  targetValue?: number | null;
  category?: string | null;
};
export type DailyTimelineActivityPayload = PlanContentPayload & {
  id: string;
  status: "planned" | "completed";
  recurringPlanId?: string | null;
};
export type SaveDailyTimelineDayPayload = {
  wakeTime: string;
  sleepTime: string;
  activities: DailyTimelineActivityPayload[];
  handledRecurringPlanIds?: string[];
  /** Bilinen sürüm (kayıt yoksa 0); sunucuda farklıysa 409 döner. */
  expectedVersion?: number;
  /** Verilirse dört alan birlikte yazılır (null temizler); verilmezse sunucudaki değerler korunur. */
  rituals?: DayRitualsPayload;
};
/** Güne başla / Günü kapat: gerçek uyanış ve yatış anı (ISO UTC), ruh hali 1–5, gün sonu notu. */
export type DayRitualsPayload = {
  startedAt: string | null;
  closedAt: string | null;
  mood: number | null;
  note: string | null;
};
export type DailyTimelineActivityDto = DailyTimelineActivityPayload & {
  isRecurringInstance: boolean;
  linkedBookTitle?: string | null;
};
export type DailyTimelineDayDto = {
  date: string;
  wakeTime: string;
  sleepTime: string;
  activities: DailyTimelineActivityDto[];
  updatedAt: string | null;
  handledRecurringPlanIds: string[];
  /** Kayıt yoksa 0. */
  version: number;
  startedAt?: string | null;
  closedAt?: string | null;
  mood?: number | null;
  note?: string | null;
};
export type RecurringPlanDto = PlanContentPayload & {
  id: string;
  weekdays: number[];
  startDate: string;
  endDate?: string | null;
};
export type CreateRecurringPlanPayload = PlanContentPayload & {
  id: string;
  weekdays: number[];
  startDate: string;
  endDate?: string | null;
};
export type UpdateRecurringPlanPayload = PlanContentPayload & {
  weekdays: number[];
  /** Boşsa tekrar süresizdir. */
  endDate?: string | null;
  newPlanId?: string | null;
  singleActivityId?: string | null;
};

/** Giriş ekranı için herkese açık ayarlar (oturum gerektirmez). */
export async function getAuthOptions(): Promise<AuthOptionsDto> {
  const response = await fetchApi("/api/v1/auth/options");
  if (!response.ok) throw new MobileApiError(`Sunucu isteği tamamlayamadı (${response.status}).`, response.status);
  return JSON.parse(response.text) as AuthOptionsDto;
}

/** API bazı enum alanlarını metin olarak döndürür; api-client tiplerindeki sayısal değerlere çevrilir. */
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

async function request<T>(path: string, options: Omit<RequestInit, "signal"> = {}, retried = false): Promise<T> {
  const sessionGeneration = authSession.currentGeneration();
  let authHeaders: Record<string, string>;
  let response: ApiResponse;
  try {
    authHeaders = await authSession.authorizationHeaders();
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    for (const [name, value] of Object.entries(authHeaders)) headers.set(name, value);
    response = await fetchApi(path, { ...options, headers });
  } catch (error) {
    throw error instanceof MobileApiError ? error : new MobileApiError(NETWORK_ERROR_MESSAGE);
  }

  // Erişim token'ı sunucuda reddedildiyse bir kez yenileyip tekrar dene (eşzamanlı istekler tek yenileme paylaşır).
  if (response.status === 401 && !retried && (await authSession.handleUnauthorized(authHeaders, sessionGeneration))) {
    return request<T>(path, options, true);
  }

  if (!response.ok) {
    const fallback =
      response.status === 403 ? "Bu işlem için yetkin yok." : `Sunucu isteği tamamlayamadı (${response.status}).`;
    const message = response.status === 401 ? SESSION_EXPIRED_MESSAGE : readProblemMessage(response.text, fallback);
    throw new MobileApiError(message, response.status);
  }

  // Silme gibi uç noktalar 204 No Content döner; gövde yoksa JSON ayrıştırılmaz.
  return (response.text ? JSON.parse(response.text) : undefined) as T;
}

export const mobileApi = {
  getDashboardSummary(): Promise<{ data: DashboardSummaryDto }> {
    return request("/api/v1/dashboard/summary");
  },
  getGoals(): Promise<{ data: GoalListResponse }> {
    return request("/api/v1/goals");
  },
  createGoal(payload: CreateGoalRequest): Promise<{ data: GoalDto }> {
    return request("/api/v1/goals", { method: "POST", body: JSON.stringify(payload) });
  },
  getExamCurriculum(examType: string): Promise<{ data: ExamSubject[] }> {
    return request(`/api/v1/exams/${examType}/curriculum`);
  },
  getExamSummary(examType: string): Promise<{ data: ExamSummaryResponse }> {
    return request(`/api/v1/exams/${examType}/summary`);
  },
  getExamAnalytics(
    examType: string,
    timeframe: "daily" | "weekly" | "monthly" | "yearly" = "weekly"
  ): Promise<{ data: ExamAnalyticsResponse }> {
    return request(`/api/v1/exams/${examType}/analytics?timeframe=${timeframe}`);
  },
  getMockExams(examType: string): Promise<{ data: MockExamDto[] }> {
    return request(`/api/v1/exams/${examType}/mock-exams`);
  },
  createMockExam(payload: CreateMockExamInput): Promise<{ data: MockExamDto }> {
    return request("/api/v1/exams/mock-exams", { method: "POST", body: JSON.stringify(payload) });
  },
  getExamGoals(examType: string): Promise<{ data: ExamGoalDto[] }> {
    return request(`/api/v1/exams/${examType}/goals`);
  },
  createExamGoal(payload: CreateExamGoalInput): Promise<{ data: ExamGoalDto }> {
    return request("/api/v1/exams/goals", { method: "POST", body: JSON.stringify(payload) });
  },
  updateExamGoal(goalId: string, payload: UpdateExamGoalInput): Promise<{ data: ExamGoalDto }> {
    return request(`/api/v1/exams/goals/${goalId}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteExamGoal(goalId: string): Promise<void> {
    return request(`/api/v1/exams/goals/${goalId}`, { method: "DELETE" });
  },
  /** `date` ("YYYY-AA-GG") verilirse yalnız o günün kayıtları, eskiden yeniye. */
  getStudySessions(date?: string): Promise<{ data: StudySession[] }> {
    return request(date ? `/api/v1/sessions?date=${date}` : "/api/v1/sessions");
  },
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
    /** Karşılanan günlük plan bloğu. */
    planBlockId?: string;
  }): Promise<{ data: StudySession }> {
    return request("/api/v1/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  /** Sınav, dil, İslami ve teknoloji kaydını siler (kitap ve spor kayıtları kendi uç noktalarından silinir). */
  deleteExamSession(id: string): Promise<void> {
    return request(`/api/v1/sessions/${id}`, { method: "DELETE" });
  },
  /** Kaydın zamanını ve/veya süresini düzeltir; verilmeyen alan değişmez. Spor kaydı spor ucundan düzenlenir. */
  adjustStudySession(id: string, payload: { sessionDate?: string; durationMinutes?: number }): Promise<void> {
    return request(`/api/v1/sessions/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  /** Kitabın günlük okuma kaydını siler; kitabın kalınan sayfası sunucuda geri çekilir. */
  deleteReadingSession(bookId: string, sessionId: string): Promise<void> {
    return request(`/api/v1/books/${bookId}/sessions/${sessionId}`, { method: "DELETE" });
  },
  async getLibrarySummary(): Promise<{ data: LibrarySummaryDto }> {
    const response = await request<{ data: LibrarySummaryDto }>("/api/v1/books");
    return { data: { ...response.data, books: response.data.books.map(normalizeBook) } };
  },
  async listBooks(params?: ListBooksParams): Promise<PagedBooksDto> {
    const searchParams = new URLSearchParams();
    if (params?.query) searchParams.set("query", params.query);
    if (params?.status !== undefined) searchParams.set("status", String(params.status));
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit));
    if (params?.cursor) searchParams.set("cursor", params.cursor);

    const queryStr = searchParams.toString();
    const url = `/api/v1/books${queryStr ? `?${queryStr}` : ""}`;
    return request<PagedBooksDto>(url);
  },
  async startNewReadingCycle(bookId: string): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>(`/api/v1/books/${bookId}/reading-cycles`, {
      method: "POST",
    });
    return { data: normalizeBook(response.data) };
  },
  async recordReadingSession(bookId: string, payload: RecordReadingSessionPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>(`/api/v1/books/${bookId}/sessions`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { data: normalizeBook(response.data) };
  },
  async createBook(payload: CreateBookPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>("/api/v1/books", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { data: normalizeBook(response.data) };
  },
  async updateBook(bookId: string, payload: UpdateBookPayload): Promise<{ data: BookDetailDto }> {
    const response = await request<{ data: BookDetailDto }>(`/api/v1/books/${bookId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return { data: normalizeBook(response.data) };
  },
  /** Kitabı ve ona bağlı kitap kayıtlarını siler. */
  deleteBook(bookId: string): Promise<void> {
    return request(`/api/v1/books/${bookId}`, { method: "DELETE" });
  },
  getSportsSummary(): Promise<{ data: SportsSummaryDto }> {
    return request("/api/v1/sports");
  },
  getSportsPreferences(): Promise<{ data: SportsPreferencesDto }> {
    return request("/api/v1/sports/preferences");
  },
  updateSportsPreferences(payload: UpdateSportsPreferencesPayload): Promise<{ data: SportsPreferencesDto }> {
    return request("/api/v1/sports/preferences", { method: "PUT", body: JSON.stringify(payload) });
  },
  getSportsCalendar(year: number, month: number): Promise<{ data: SportsCalendarResponse }> {
    return request(`/api/v1/sports/calendar?year=${year}&month=${month}`);
  },
  getSportsAnalytics(timeframe: "daily" | "weekly" | "monthly" | "yearly"): Promise<{ data: SportsAnalyticsResponse }> {
    const pascalTimeframe = timeframe.charAt(0).toUpperCase() + timeframe.slice(1);
    return request(`/api/v1/sports/analytics?timeframe=${pascalTimeframe}`);
  },
  recordSportSession(payload: CreateSportSessionPayload): Promise<{ data: SportSessionDto }> {
    return request("/api/v1/sports/sessions", { method: "POST", body: JSON.stringify(payload) });
  },
  /** Kaydı yerinde günceller (ör. bugünkü antrenmana ek tur); verilmeyen tarih korunur. */
  updateSportSession(sessionId: string, payload: UpdateSportSessionPayload): Promise<{ data: SportSessionDto }> {
    return request(`/api/v1/sports/sessions/${sessionId}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteSportSession(sessionId: string): Promise<unknown> {
    return request(`/api/v1/sports/sessions/${sessionId}`, { method: "DELETE" });
  },
  getLanguageProfiles(): Promise<{ data: LanguageProfileDto[] }> {
    return request("/api/v1/languages/profiles");
  },
  createLanguageProfile(payload: CreateLanguageProfilePayload): Promise<{ data: LanguageProfileDto }> {
    return request("/api/v1/languages/profiles", { method: "POST", body: JSON.stringify(payload) });
  },
  updateLanguageLevel(languageCode: string, currentLevel: string): Promise<unknown> {
    return request(`/api/v1/languages/profiles/${encodeURIComponent(languageCode)}`, {
      method: "PUT",
      body: JSON.stringify({ currentLevel }),
    });
  },
  deleteLanguageProfile(languageCode: string): Promise<void> {
    return request(`/api/v1/languages/profiles/${encodeURIComponent(languageCode)}`, { method: "DELETE" });
  },
  recordLanguageSession(
    languageCode: string,
    durationMinutes: number,
    activityType: string,
    notes?: string,
    sessionDate?: string,
    planBlockId?: string
  ): Promise<{ data?: { id: string } }> {
    return request(`/api/v1/languages/${encodeURIComponent(languageCode)}/sessions`, {
      method: "POST",
      body: JSON.stringify({
        durationMinutes,
        activityType,
        ...(notes ? { notes } : {}),
        ...(sessionDate ? { sessionDate } : {}),
        ...(planBlockId ? { planBlockId } : {}),
      }),
    });
  },
  getIslamSummary(): Promise<{ data: IslamSummaryDto }> {
    return request("/api/v1/islam/summary");
  },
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
    const response = await request<{ data: BudgetEntryDto }>("/api/v1/budget/entries", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { data: normalizeBudgetEntry(response.data) };
  },
  deleteBudgetEntry(id: string): Promise<void> {
    return request(`/api/v1/budget/entries/${id}`, { method: "DELETE" });
  },
  getUserModules(): Promise<{ data: UserModulesResponse }> {
    return request("/api/v1/user-modules");
  },
  updateUserModules(enabledModuleKeys: string[]): Promise<{ data: AppModulePreference[] }> {
    return request("/api/v1/user-modules", { method: "PUT", body: JSON.stringify({ enabledModuleKeys }) });
  },
  getCurrentUser(): Promise<{ data: CurrentUserDto }> {
    return request("/api/v1/auth/me");
  },
  confirmEmail(code: string): Promise<void> {
    return request("/api/v1/auth/confirm-email", { method: "POST", body: JSON.stringify({ code }) });
  },
  resendEmailConfirmation(): Promise<void> {
    return request("/api/v1/auth/resend-confirmation", { method: "POST", body: "{}" });
  },
  getUserPreferences(): Promise<{ data: { timeZoneId: string } }> {
    return request("/api/v1/user-preferences");
  },
  updateTimeZone(timeZoneId: string): Promise<{ data: { timeZoneId: string } }> {
    return request("/api/v1/user-preferences/time-zone", { method: "PUT", body: JSON.stringify({ timeZoneId }) });
  },
  getDailyTimelineDay(date: string): Promise<{ data: DailyTimelineDayDto | null }> {
    return request(`/api/v1/daily-timeline/${date}`);
  },
  saveDailyTimelineDay(date: string, payload: SaveDailyTimelineDayPayload): Promise<{ data: DailyTimelineDayDto }> {
    return request(`/api/v1/daily-timeline/${date}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  getRecurringPlans(): Promise<{ data: RecurringPlanDto[] }> {
    return request("/api/v1/recurring-plans");
  },
  createRecurringPlan(payload: CreateRecurringPlanPayload): Promise<unknown> {
    return request("/api/v1/recurring-plans", { method: "POST", body: JSON.stringify(payload) });
  },
  /** `from` gününden itibaren değiştirir; önceki günler korunur. */
  updateRecurringPlan(id: string, from: string, payload: UpdateRecurringPlanPayload): Promise<unknown> {
    return request(`/api/v1/recurring-plans/${id}?from=${from}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteRecurringPlan(id: string, from: string): Promise<unknown> {
    return request(`/api/v1/recurring-plans/${id}?from=${from}`, { method: "DELETE" });
  },
  getCoursesOverview(): Promise<{ data: CoursesOverviewDto }> {
    return request("/api/v1/courses");
  },
  updateCourseSettings(payload: UpdateCourseSettingsPayload): Promise<{ data: CourseSettingsDto }> {
    return request("/api/v1/courses/settings", { method: "PUT", body: JSON.stringify(payload) });
  },
  createCourse(payload: CreateCoursePayload): Promise<{ data: CourseDto }> {
    return request("/api/v1/courses", { method: "POST", body: JSON.stringify(payload) });
  },
  updateCourse(id: string, payload: UpdateCoursePayload): Promise<{ data: CourseDto }> {
    return request(`/api/v1/courses/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteCourse(id: string): Promise<void> {
    return request(`/api/v1/courses/${id}`, { method: "DELETE" });
  },
  upsertCourseSlot(payload: UpsertCourseSlotPayload): Promise<{ data: CourseSlotDto }> {
    return request("/api/v1/courses/slots", { method: "PUT", body: JSON.stringify(payload) });
  },
  deleteCourseSlot(id: string): Promise<void> {
    return request(`/api/v1/courses/slots/${id}`, { method: "DELETE" });
  },
};
