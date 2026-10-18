import type { StudySession, ApiResponse } from "@personalhub/shared";

export interface HealthStepEntry { id: string; userId: string; date: string; steps: number }
export interface HealthWeightEntry { id: string; measuredAt: string; weightKg: number; note?: string | null }
export interface HealthSummary { steps: HealthStepEntry[]; weights: HealthWeightEntry[]; stepGoal: number }

export interface StudySessionInput {
  moduleType: string;
  subjectId: string;
  subjectName: string;
  durationMinutes: number;
  correctCount?: number;
  incorrectCount?: number;
  emptyCount?: number;
  totalCount?: number;
  notes?: string;
  sessionDate?: string;
}

export type DailyTimelineActivityType =
  | "study"
  | "reading"
  | "sport"
  | "language"
  | "worship"
  | "work"
  | "break"
  | "other";

export type DailyTimelineActivityStatus = "planned" | "completed";

export interface DailyTimelineActivity {
  id: string;
  title: string;
  type: DailyTimelineActivityType;
  start: string;
  end: string;
  note: string;
  linkedBookId?: string;
  linkedBookTitle?: string;
  sourceRecordId?: string;
  sourceModuleKey?: string;
  status: DailyTimelineActivityStatus;
  pagesRead?: number;
}

export interface DailyTimelineDay {
  date: string;
  wakeTime: string;
  sleepTime: string;
  activities: DailyTimelineActivity[];
  updatedAt: string;
}

export interface SaveDailyTimelineDayInput {
  wakeTime: string;
  sleepTime: string;
  activities: DailyTimelineActivity[];
}

export interface ExamPreparationPreferences {
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  targetNet: number | null;
  examDate: string | null;
}

export type MockExamScope = "subject" | "topic" | "fullExam";
export interface MockExamResultInput {
  subjectId: string; subjectName: string; topicId?: string | null; topicName?: string | null;
  correctCount: number; incorrectCount: number; emptyCount: number; durationMinutes: number; notes?: string;
}
export interface CreateMockExamInput {
  examType: "tyt" | "ayt" | "kpss" | "lgs"; scope: MockExamScope; title: string; takenAt: string;
  durationMinutes: number; notes?: string; studyNotes?: string; reviewTopics?: string; results: MockExamResultInput[];
}
export interface MockExamResultDto {
  id: string; subjectId: string; subjectName: string; topicId: string | null; topicName: string | null;
  correctCount: number; incorrectCount: number; emptyCount: number; totalCount: number; netScore: number;
  durationMinutes: number; notes: string | null;
}
export interface MockExamDto {
  id: string; examType: "tyt" | "ayt" | "kpss" | "lgs"; scope: MockExamScope; title: string; takenAt: string; durationMinutes: number;
  totalQuestions: number; correctCount: number; incorrectCount: number; emptyCount: number; totalNet: number;
  notes: string | null; studyNotes: string | null; reviewTopics: string | null; results: MockExamResultDto[];
}

export interface AppModuleDefinition {
  key: string;
  name: string;
  description: string;
  route: string;
  isCore: boolean;
  enabledByDefault: boolean;
}

export interface AppModulePreference {
  key: string;
  isEnabled: boolean;
}

export interface UserModulesResponse {
  catalog: AppModuleDefinition[];
  preferences: AppModulePreference[];
}

export interface ExamStudySessionUpdateInput {
  durationMinutes: number;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  notes?: string;
}

export interface ExamTopic {
  id: string;
  name: string;
  order: number;
  isPersonal?: boolean;
}

export interface ExamSubject {
  id: string;
  name: string;
  icon: string;
  topics: ExamTopic[];
}

export interface ExamProgressDto {
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicName: string;
  totalMinutes: number;
  sessionCount: number;
  correctCount: number;
  incorrectCount: number;
  totalCount: number;
  netScore: number;
  accuracyPercentage: number;
  masteryScore: number;
  lastStudiedAt: string | null;
}

export interface TimeframeStatDto {
  label: string;
  dateKey: string;
  minutes: number;
  questions: number;
  correct: number;
  incorrect: number;
  netScore: number;
}

export interface ExamAnalyticsResponse {
  examType: number;
  timeframe: string;
  totalMinutes: number;
  totalQuestions: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalNet: number;
  overallAccuracy: number;
  timeline: TimeframeStatDto[];
  subjectBreakdown: ExamProgressDto[];
}

export interface ModuleTimeDistributionDto {
  moduleName: string;
  moduleKey: string;
  color: string;
  totalMinutes: number;
  sessionCount: number;
  percentage: number;
}

export interface DailyActivityDistributionDto {
  date: string;
  dayLabel: string;
  totalMinutes: number;
  sessionCount: number;
}

export interface RecentActivityItemDto {
  id: string;
  moduleKey: string;
  moduleName: string;
  subjectName: string;
  durationMinutes: number;
  correctCount: number | null;
  incorrectCount: number | null;
  totalCount: number | null;
  netScore: number | null;
  notes: string | null;
  createdAt: string;
}

export interface LifeBalanceRadarDto {
  dimension: string;
  score: number;
  minutes: number;
}

export interface DashboardSummaryDto {
  totalMinutesOverall: number;
  totalSessionsOverall: number;
  currentWeekMinutes: number;
  todayMinutes: number;
  activeStreakDays: number;
  topModuleKey: string;
  topModuleName: string;
  moduleBreakdown: ModuleTimeDistributionDto[];
  last7DaysTrend: DailyActivityDistributionDto[];
  lifeBalanceRadar: LifeBalanceRadarDto[];
  recentActivities: RecentActivityItemDto[];
}

export interface GoalDto {
  id: string;
  moduleKey: string;
  moduleName: string;
  title: string;
  periodType: "weekly" | "monthly";
  targetMinutes: number;
  currentMinutes: number;
  progressPercent: number;
  isCompleted: boolean;
  createdAt: string;
  periodHistory: GoalPeriodHistoryDto[];
}

export interface GoalPeriodHistoryDto {
  periodStart: string;
  targetMinutes: number;
  completedMinutes: number;
  progressPercent: number;
  isCompleted: boolean;
}

export interface CreateGoalRequest {
  moduleKey: string;
  title: string;
  periodType: "weekly" | "monthly";
  targetMinutes: number;
}

export interface UpdateGoalRequest {
  title: string;
  periodType: "weekly" | "monthly";
  targetMinutes: number;
}

export interface GoalListResponse {
  goals: GoalDto[];
  totalGoals: number;
  completedGoals: number;
}

export interface ExportSessionDto {
  id: string;
  moduleKey: string;
  moduleName: string;
  subjectName: string;
  durationMinutes: number;
  correctCount: number | null;
  incorrectCount: number | null;
  totalCount: number | null;
  netScore: number | null;
  notes: string | null;
  createdAt: string;
}

export interface ExportSummaryDto {
  totalSessions: number;
  totalMinutes: number;
  sessions: ExportSessionDto[];
}

export interface ExamSummaryResponse {
  examType: number;
  totalMinutes: number;
  totalQuestions: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalNet: number;
  overallAccuracy: number;
  topicProgresses: ExamProgressDto[];
  weakestTopics: ExamProgressDto[];
}

export interface BookNoteDto {
  id: string;
  bookId: string;
  content: string;
  pageNumber: number | null;
  createdAt: string;
}

export interface BookDetailDto {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  category: string | null;
  totalPages: number;
  currentPage: number;
  progressPercentage: number;
  status: number;
  totalMinutesRead: number;
  sessionCount: number;
  rating: number | null;
  summary: string | null;
  lastReadAt: string | null;
  notes: BookNoteDto[];
  currentReadingCycle: number;
  readingCycles: ReadingCycleDto[];
  readingSessions: ReadingSessionDto[];
}

export interface ReadingSessionDto {
  id: string;
  createdAt: string;
  durationMinutes: number;
  startPage: number | null;
  endPage: number | null;
  pagesRead: number | null;
  readingCycleNumber: number;
  notes: string | null;
}

export interface ReadingCycleDto {
  cycleNumber: number;
  startedAt: string;
  completedAt: string | null;
  pagesRead: number;
  activeReadingDays: number;
  daysToComplete: number | null;
  totalMinutesRead: number;
  sessionCount: number;
}

export interface LibrarySummaryDto {
  totalBooks: number;
  currentlyReading: number;
  completedBooks: number;
  totalPagesRead: number;
  totalMinutesRead: number;
  books: BookDetailDto[];
}

export interface CreateBookPayload {
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  totalPages: number;
  status: number;
}

export interface UpdateBookPayload {
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  totalPages: number;
  currentPage: number;
  status: number;
}

function normalizeBookStatus(status: number | string): number {
  if (typeof status === "number") return status;
  const statusByName: Record<string, number> = {
    planned: 1,
    reading: 2,
    done: 3,
    paused: 4,
  };
  return statusByName[status.toLowerCase()] ?? Number(status);
}

function normalizeBook(book: BookDetailDto): BookDetailDto {
  return { ...book, status: normalizeBookStatus(book.status) };
}

export interface RecordReadingSessionPayload {
  newCurrentPage: number;
  durationMinutes: number;
  notes?: string;
  sessionDate?: string;
  startPage: number;
  endPage: number;
  /** Karşılanan günlük plan bloğu. */
  planBlockId?: string;
}

export interface BudgetEntryDto {
  id: string;
  scope: number;
  type: number;
  amount: number;
  category: string;
  description: string | null;
  entryDate: string;
  memberName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetEntryPayload {
  scope: number;
  type: number;
  amount: number;
  category: string;
  description?: string;
  entryDate: string;
  memberName?: string;
}

function normalizeBudgetEntry(entry: BudgetEntryDto): BudgetEntryDto {
  const enumValue = (value: number | string, names: Record<string, number>) =>
    typeof value === "number"
      ? value
      : (names[value.toLowerCase()] ?? Number(value));
  return {
    ...entry,
    scope: enumValue(entry.scope, { personal: 1, household: 2 }),
    type: enumValue(entry.type, { income: 1, expense: 2 }),
  };
}

export interface VocabularyCardDto {
  id: string;
  languageCode: string;
  word: string;
  meaning: string;
  exampleSentence: string | null;
  phonetic: string | null;
  easinessFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  isDue: boolean;
}

export interface LanguageProfileDto {
  id: string;
  languageCode: string;
  languageName: string;
  flag: string;
  currentLevel: string;
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  speakingScore: number;
  totalWords: number;
  dueWordsCount: number;
  totalStudyMinutes: number;
}

export interface CreateLanguageProfilePayload {
  languageCode: string;
  languageName: string;
  currentLevel: string;
  flag?: string;
}

export interface CreateVocabularyCardPayload {
  languageCode: string;
  word: string;
  meaning: string;
  exampleSentence?: string;
  phonetic?: string;
}

export interface UpdateVocabularyCardPayload {
  word: string;
  meaning: string;
  exampleSentence?: string;
  phonetic?: string;
}

export interface SportSessionDto {
  id: string;
  branch: string;
  durationMinutes: number;
  distanceKm: number | null;
  caloriesBurned: number | null;
  notes: string | null;
  sessionDate: string;
  createdAt: string;
  /** Karşılanan günlük plan bloğu; plansız kayıtta yok. */
  planBlockId?: string | null;
}

export interface PersonalRecordDto {
  id: string;
  branch: string;
  title: string;
  value: number;
  unit: string;
  achievedAt: string;
}

export interface BranchStatDto {
  branch: string;
  totalMinutes: number;
  sessionCount: number;
  percentage: number;
}

export interface DailyActivityDto {
  date: string;
  totalMinutes: number;
  sessionCount: number;
}

export interface SportPeriodStatDto {
  periodLabel: string;
  dateRangeLabel: string;
  totalMinutes: number;
  sessionCount: number;
  totalDistanceKm: number;
  totalCalories: number;
  sessions: SportSessionDto[];
}

export interface SportsCalendarDayDto {
  date: string; // YYYY-MM-DD
  totalMinutes: number;
  sessionCount: number;
  totalDistanceKm: number;
  totalCalories: number;
  sessions: SportSessionDto[];
}

export interface SportsCalendarResponse {
  year: number;
  month: number;
  totalMonthMinutes: number;
  totalMonthSessions: number;
  totalMonthDistanceKm: number;
  totalMonthCalories: number;
  days: SportsCalendarDayDto[];
}

export interface SportsAnalyticsResponse {
  timeframe: string;
  totalMinutes: number;
  totalSessions: number;
  totalDistanceKm: number;
  totalCalories: number;
  activeDays: number;
  periods: SportPeriodStatDto[];
  branchBreakdown: BranchStatDto[];
}

export interface HuaweiSportImportItem {
  activityType?: string;
  durationMinutes?: number;
  durationSeconds?: number;
  distanceKm?: number;
  distanceMeters?: number;
  calories?: number;
  startTime?: string;
  note?: string;
}

export interface HuaweiSportImportPayload {
  activities: HuaweiSportImportItem[];
}

export interface SportsSummaryDto {
  totalMinutes: number;
  totalSessions: number;
  currentWeekMinutes: number;
  streakDays: number;
  branchBreakdown: BranchStatDto[];
  personalRecords: PersonalRecordDto[];
  recentActivityHeatmap: DailyActivityDto[];
  recentSessions: SportSessionDto[];
}

export interface CreateSportSessionPayload {
  branch: string;
  durationMinutes: number;
  distanceKm?: number;
  caloriesBurned?: number;
  notes?: string;
  sessionDate?: string;
  /** Karşılanan günlük plan bloğu. */
  planBlockId?: string;
}

export interface IslamTopicProgressDto {
  topicId: string;
  categoryId: string;
  title: string;
  totalMinutes: number;
  sessionCount: number;
  notesCount: number;
  lastStudiedAt: string | null;
  needsReview: boolean;
  daysSinceStudy: number;
}

export interface IslamCategoryProgressDto {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  totalMinutes: number;
  completedTopicsCount: number;
  totalTopicsCount: number;
  masteryPercentage: number;
  topics: IslamTopicProgressDto[];
}

export interface IslamNoteDto {
  id: string;
  topicId: string;
  title: string;
  content: string;
  referenceSource: string | null;
  createdAt: string;
}

export interface IslamSummaryDto {
  totalMinutes: number;
  totalSessions: number;
  totalNotes: number;
  dueReviewsCount: number;
  categories: IslamCategoryProgressDto[];
  dueReviewTopics: IslamTopicProgressDto[];
  recentNotes: IslamNoteDto[];
}

export interface PrayerTrackingDayDto {
  date: string;
  fajrSunnahBefore: boolean;
  fajrFard: boolean;
  dhuhrSunnahBefore: boolean;
  dhuhrFard: boolean;
  dhuhrSunnahAfter: boolean;
  asrSunnahBefore: boolean;
  asrFard: boolean;
  maghribFard: boolean;
  maghribSunnahAfter: boolean;
  ishaSunnahBefore: boolean;
  ishaFard: boolean;
  ishaSunnahAfter: boolean;
  ishaWitr: boolean;
  updatedAt: string;
}

export type UpsertPrayerTrackingPayload = Omit<
  PrayerTrackingDayDto,
  "updatedAt"
>;

export interface QuranReadingProgressDayDto {
  id: string;
  date: string;
  khatmNumber: number;
  startPage: number;
  lastPage: number;
}

export interface QuranReadingProgressDto {
  currentKhatmNumber: number;
  completedKhatms: number;
  lastPage: number;
  currentJuzNumber: number;
  completedJuzNumbers: number[];
  totalPages: number;
}

export interface QuranReadingStartDto {
  khatmNumber: number;
  startPage: number;
}

export interface RecordQuranReadingPayload {
  date: string;
  lastPage: number;
}

export interface CreateIslamSessionPayload {
  topicId: string;
  topicTitle: string;
  durationMinutes: number;
  notes?: string;
  referenceSource?: string;
}

export interface CreateIslamNotePayload {
  topicId: string;
  title: string;
  content: string;
  referenceSource?: string;
}

export interface TechResourceDto {
  id: string;
  topicId: string;
  title: string;
  url: string;
  type: number;
  isCompleted: boolean;
}

export interface TechTopicDto {
  id: string;
  phaseId: string;
  title: string;
  tag: string;
  status: number;
  order: number;
  resources: TechResourceDto[];
}

export interface TechPhaseDto {
  id: string;
  phaseNumber: string;
  title: string;
  subtitle: string;
  order: number;
  topics: TechTopicDto[];
  completedCount: number;
  totalCount: number;
  progressPercentage: number;
}

export interface TechPortfolioProjectDto {
  id: string;
  title: string;
  description: string;
  repoUrl: string;
  liveUrl: string | null;
  techStack: string[];
  createdAt: string;
}

export interface TechRoadmapSummaryDto {
  totalStudyMinutes: number;
  totalTopics: number;
  completedTopics: number;
  overallProgressPercentage: number;
  phases: TechPhaseDto[];
  projects: TechPortfolioProjectDto[];
}

export interface UpdateTopicStatusPayload {
  topicId: string;
  status: number;
}

export interface RecordTechSessionPayload {
  topicId: string;
  topicTitle: string;
  durationMinutes: number;
  notes?: string;
}

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly traceId?: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

class ApiClient {
  private baseUrl = "http://localhost:5000";
  private readonly accessTokenKey = "personalhub.access-token";
  private readonly refreshTokenKey = "personalhub.refresh-token";
  private readonly expiresAtKey = "personalhub.token-expires-at";
  private readonly guestSessionKey = "personalhub.guest-session";

  constructor(baseUrl: string = "http://localhost:5000") {
    this.configureBaseUrl(baseUrl);
  }

  configureBaseUrl(baseUrl: string): void {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  isAuthenticated(): boolean {
    return Boolean(
      sessionStorage.getItem(this.accessTokenKey) || this.isGuestSession(),
    );
  }

  isGuestSession(): boolean {
    return sessionStorage.getItem(this.guestSessionKey) === "true";
  }

  startGuestSession(): void {
    this.clearStoredCredentials();
    sessionStorage.setItem(this.guestSessionKey, "true");
  }

  async getAuthOptions(): Promise<{ guestEnabled: boolean }> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/options`);
    if (!response.ok) throw new Error((await this.readError(response)).message);
    return response.json() as Promise<{ guestEnabled: boolean }>;
  }

  async getUserPreferences(): Promise<{ data: { timeZoneId: string } }> {
    return this.request<{ data: { timeZoneId: string } }>(
      "/api/v1/user-preferences",
    );
  }

  async getUserModules(): Promise<{ data: UserModulesResponse }> {
    return this.request<{ data: UserModulesResponse }>("/api/v1/user-modules");
  }

  async updateUserModules(
    enabledModuleKeys: string[],
  ): Promise<{ data: AppModulePreference[] }> {
    return this.request<{ data: AppModulePreference[] }>(
      "/api/v1/user-modules",
      {
        method: "PUT",
        body: JSON.stringify({ enabledModuleKeys }),
      },
    );
  }

  async updateTimeZone(
    timeZoneId: string,
  ): Promise<{ data: { timeZoneId: string } }> {
    return this.request<{ data: { timeZoneId: string } }>(
      "/api/v1/user-preferences/time-zone",
      {
        method: "PUT",
        body: JSON.stringify({ timeZoneId }),
      },
    );
  }

  async getExamPreparationPreferences(): Promise<{
    data: ExamPreparationPreferences;
  }> {
    return this.request<{ data: ExamPreparationPreferences }>(
      "/api/v1/user-preferences/exam-preparation",
    );
  }

  async updateExamPreparationPreferences(
    preferences: ExamPreparationPreferences,
  ): Promise<{ data: ExamPreparationPreferences }> {
    return this.request<{ data: ExamPreparationPreferences }>(
      "/api/v1/user-preferences/exam-preparation",
      {
        method: "PUT",
        body: JSON.stringify(preferences),
      },
    );
  }

  clearAuthentication(): void {
    this.clearStoredCredentials();
    window.dispatchEvent(new Event("personalhub-auth-expired"));
  }

  private clearStoredCredentials(): void {
    sessionStorage.removeItem(this.accessTokenKey);
    sessionStorage.removeItem(this.refreshTokenKey);
    sessionStorage.removeItem(this.expiresAtKey);
    sessionStorage.removeItem(this.guestSessionKey);
  }

  async register(email: string, password: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) throw new Error((await this.readError(response)).message);
  }

  async login(email: string, password: string): Promise<void> {
    const tokens = await this.request<{
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    }>(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false,
    );

    sessionStorage.setItem(this.accessTokenKey, tokens.accessToken);
    sessionStorage.setItem(this.refreshTokenKey, tokens.refreshToken);
    sessionStorage.setItem(
      this.expiresAtKey,
      String(Date.now() + tokens.expiresIn * 1000),
    );
  }

  async logout(): Promise<void> {
    if (this.isGuestSession()) {
      this.clearAuthentication();
      return;
    }
    // The server revokes the session identified by the refresh token; access tokens expire on their own.
    const refreshToken = sessionStorage.getItem(this.refreshTokenKey);
    try {
      if (refreshToken) {
        await fetch(`${this.baseUrl}/api/v1/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch {
      // Offline logout still clears local credentials.
    } finally {
      this.clearAuthentication();
    }
  }

  async downloadCsv(moduleKey?: string): Promise<void> {
    const query = moduleKey
      ? `?moduleKey=${encodeURIComponent(moduleKey)}`
      : "";
    const endpoint = `/api/v1/export/csv${query}`;
    const send = () => {
      const headers = new Headers();
      const token = sessionStorage.getItem(this.accessTokenKey);
      if (this.isGuestSession()) headers.set("X-PersonalHub-Guest", "true");
      else if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(`${this.baseUrl}${endpoint}`, { headers });
    };
    let response = await send();
    if (response.status === 401 && (await this.refreshAuthentication()))
      response = await send();
    if (!response.ok) throw new Error((await this.readError(response)).message);

    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `personalhub-export-${moduleKey || "all"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    allowRefresh = true,
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    const accessToken = sessionStorage.getItem(this.accessTokenKey);
    const isGuest = this.isGuestSession();
    const isPublicAuthEndpoint = [
      "/api/v1/auth/register",
      "/api/v1/auth/login",
      "/api/v1/auth/refresh",
    ].includes(endpoint);
    if (isGuest && !isPublicAuthEndpoint)
      headers.set("X-PersonalHub-Guest", "true");
    else if (accessToken && !isPublicAuthEndpoint)
      headers.set("Authorization", `Bearer ${accessToken}`);

    let response = await fetch(url, { ...options, headers });
    if (
      response.status === 401 &&
      allowRefresh &&
      (await this.refreshAuthentication())
    ) {
      const refreshedHeaders = new Headers(options.headers);
      refreshedHeaders.set("Content-Type", "application/json");
      const refreshedToken = sessionStorage.getItem(this.accessTokenKey);
      if (refreshedToken)
        refreshedHeaders.set("Authorization", `Bearer ${refreshedToken}`);
      response = await fetch(url, { ...options, headers: refreshedHeaders });
    }
    if (!response.ok) {
      const error = await this.readError(response);
      throw new ApiRequestError(response.status, error.message, error.traceId);
    }

    if (response.status === 204) return undefined as T;
    return response.json();
  }

  private refreshInFlight: Promise<boolean> | null = null;

  /**
   * Refresh tokens rotate on every use and replaying a used one revokes the whole session, so concurrent
   * 401s must share a single refresh request.
   */
  private refreshAuthentication(): Promise<boolean> {
    this.refreshInFlight ??= this.performRefresh().finally(() => {
      this.refreshInFlight = null;
    });
    return this.refreshInFlight;
  }

  private async performRefresh(): Promise<boolean> {
    const refreshToken = sessionStorage.getItem(this.refreshTokenKey);
    if (!refreshToken) return false;

    const response = await fetch(`${this.baseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) {
      this.clearAuthentication();
      return false;
    }

    const tokens = (await response.json()) as {
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    };
    sessionStorage.setItem(this.accessTokenKey, tokens.accessToken);
    sessionStorage.setItem(this.refreshTokenKey, tokens.refreshToken);
    sessionStorage.setItem(
      this.expiresAtKey,
      String(Date.now() + tokens.expiresIn * 1000),
    );
    return true;
  }

  private async readError(response: Response): Promise<{ message: string; traceId?: string }> {
    const body = await response.text();
    try {
      const problem = JSON.parse(body) as {
        detail?: string;
        title?: string;
        traceId?: string;
        errors?:
          Record<string, string[]> | { code?: string; description?: string }[];
      };
      const validationMessages = Array.isArray(problem.errors)
        ? problem.errors
            .map((error) => error.description)
            .filter(Boolean)
            .join(" ")
        : Object.values(problem.errors ?? {})
            .flat()
            .join(" ");
      const message = problem.detail ?? problem.title ?? (validationMessages || body);
      return {
        message: problem.traceId ? `${message} (İstek kodu: ${problem.traceId})` : message,
        ...(problem.traceId ? { traceId: problem.traceId } : {}),
      };
    } catch {
      return { message: body || `API Error ${response.status}` };
    }
  }

  // Sessions
  async getSessions(): Promise<ApiResponse<StudySession[]>> {
    return this.request<ApiResponse<StudySession[]>>("/api/v1/sessions");
  }

  async createSession(
    session: StudySessionInput,
  ): Promise<ApiResponse<StudySession>> {
    return this.request<ApiResponse<StudySession>>("/api/v1/sessions", {
      method: "POST",
      body: JSON.stringify(session),
    });
  }

  async updateExamSession(
    id: string,
    session: ExamStudySessionUpdateInput,
  ): Promise<void> {
    await this.request<void>(`/api/v1/sessions/${id}`, {
      method: "PUT",
      body: JSON.stringify(session),
    });
  }

  async deleteExamSession(id: string): Promise<void> {
    await this.request<void>(`/api/v1/sessions/${id}`, { method: "DELETE" });
  }

  async getDailyTimelineDay(date: string): Promise<{ data: DailyTimelineDay | null }> {
    return this.request<{ data: DailyTimelineDay | null }>(
      `/api/v1/daily-timeline/${date}`,
    );
  }

  async saveDailyTimelineDay(
    date: string,
    day: SaveDailyTimelineDayInput,
  ): Promise<{ data: DailyTimelineDay }> {
    return this.request<{ data: DailyTimelineDay }>(
      `/api/v1/daily-timeline/${date}`,
      { method: "PUT", body: JSON.stringify(day) },
    );
  }

  // Exams
  async getCurriculum(type: string): Promise<{ data: ExamSubject[] }> {
    return this.request<{ data: ExamSubject[] }>(
      `/api/v1/exams/${type}/curriculum`,
    );
  }

  async getExamSummary(type: string): Promise<{ data: ExamSummaryResponse }> {
    return this.request<{ data: ExamSummaryResponse }>(
      `/api/v1/exams/${type}/summary`,
    );
  }

  async getExamAnalytics(
    type: string,
    timeframe: "daily" | "weekly" | "monthly" | "yearly" = "daily",
  ): Promise<{ data: ExamAnalyticsResponse }> {
    return this.request<{ data: ExamAnalyticsResponse }>(
      `/api/v1/exams/${type}/analytics?timeframe=${timeframe}`,
    );
  }

  async getMockExams(type: string): Promise<{ data: MockExamDto[] }> {
    return this.request<{ data: MockExamDto[] }>(`/api/v1/exams/${type}/mock-exams`);
  }

  async createMockExam(input: CreateMockExamInput): Promise<{ data: MockExamDto }> {
    return this.request<{ data: MockExamDto }>("/api/v1/exams/mock-exams", { method: "POST", body: JSON.stringify(input) });
  }

  async addExamSubject(
    type: string,
    name: string,
    icon: string = "book",
  ): Promise<{ data: ExamSubject }> {
    return this.request<{ data: ExamSubject }>(
      `/api/v1/exams/${type}/subjects`,
      {
        method: "POST",
        body: JSON.stringify({ name, icon }),
      },
    );
  }

  async updateExamSubject(
    subjectId: string,
    name: string,
    icon: string = "book",
  ): Promise<{ data: ExamSubject }> {
    return this.request<{ data: ExamSubject }>(
      `/api/v1/exams/subjects/${subjectId}`,
      {
        method: "PUT",
        body: JSON.stringify({ name, icon }),
      },
    );
  }

  async deleteExamSubject(subjectId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/exams/subjects/${subjectId}`,
      {
        method: "DELETE",
      },
    );
  }

  async addExamTopic(
    subjectId: string,
    name: string,
    order: number = 1,
  ): Promise<{ data: ExamTopic }> {
    return this.request<{ data: ExamTopic }>(
      `/api/v1/exams/subjects/${subjectId}/topics`,
      {
        method: "POST",
        body: JSON.stringify({ name, order }),
      },
    );
  }

  async updateExamTopic(
    subjectId: string,
    topicId: string,
    name: string,
    order: number = 1,
  ): Promise<{ data: ExamTopic }> {
    return this.request<{ data: ExamTopic }>(
      `/api/v1/exams/subjects/${subjectId}/topics/${topicId}`,
      {
        method: "PUT",
        body: JSON.stringify({ name, order }),
      },
    );
  }

  async deleteExamTopic(
    subjectId: string,
    topicId: string,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/exams/subjects/${subjectId}/topics/${topicId}`,
      {
        method: "DELETE",
      },
    );
  }

  // Books
  async getLibrarySummary(): Promise<{ data: LibrarySummaryDto }> {
    const response = await this.request<{ data: LibrarySummaryDto }>(
      "/api/v1/books",
    );
    return {
      data: { ...response.data, books: response.data.books.map(normalizeBook) },
    };
  }

  async getBookById(id: string): Promise<{ data: BookDetailDto }> {
    const response = await this.request<{ data: BookDetailDto }>(
      `/api/v1/books/${id}`,
    );
    return { data: normalizeBook(response.data) };
  }

  async createBook(
    payload: CreateBookPayload,
  ): Promise<{ data: BookDetailDto }> {
    const response = await this.request<{ data: BookDetailDto }>(
      "/api/v1/books",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return { data: normalizeBook(response.data) };
  }

  async updateBook(
    id: string,
    payload: UpdateBookPayload,
  ): Promise<{ data: BookDetailDto }> {
    const response = await this.request<{ data: BookDetailDto }>(
      `/api/v1/books/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
    return { data: normalizeBook(response.data) };
  }

  async deleteBook(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/books/${id}`, {
      method: "DELETE",
    });
  }

  async recordReadingSession(
    id: string,
    payload: RecordReadingSessionPayload,
  ): Promise<{ data: BookDetailDto }> {
    const response = await this.request<{ data: BookDetailDto }>(
      `/api/v1/books/${id}/sessions`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return { data: normalizeBook(response.data) };
  }

  async startNewReadingCycle(id: string): Promise<{ data: BookDetailDto }> {
    const response = await this.request<{ data: BookDetailDto }>(
      `/api/v1/books/${id}/reading-cycles`,
      {
        method: "POST",
      },
    );
    return { data: normalizeBook(response.data) };
  }

  async addBookNote(
    id: string,
    content: string,
    pageNumber?: number,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/books/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ content, pageNumber }),
    });
  }

  // Budget
  async getBudgetEntries(
    scope: number,
    from: string,
    to: string,
  ): Promise<{ data: BudgetEntryDto[] }> {
    const query = new URLSearchParams({ scope: String(scope), from, to });
    const response = await this.request<{ data: BudgetEntryDto[] }>(
      `/api/v1/budget/entries?${query}`,
    );
    return { data: response.data.map(normalizeBudgetEntry) };
  }

  async createBudgetEntry(
    payload: BudgetEntryPayload,
  ): Promise<{ data: BudgetEntryDto }> {
    const response = await this.request<{ data: BudgetEntryDto }>(
      "/api/v1/budget/entries",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return { data: normalizeBudgetEntry(response.data) };
  }

  async updateBudgetEntry(
    id: string,
    payload: BudgetEntryPayload,
  ): Promise<{ data: BudgetEntryDto }> {
    const response = await this.request<{ data: BudgetEntryDto }>(
      `/api/v1/budget/entries/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
    return { data: normalizeBudgetEntry(response.data) };
  }

  async deleteBudgetEntry(id: string): Promise<void> {
    await this.request<void>(`/api/v1/budget/entries/${id}`, {
      method: "DELETE",
    });
  }

  // Language
  async getLanguageProfiles(): Promise<{ data: LanguageProfileDto[] }> {
    return this.request<{ data: LanguageProfileDto[] }>(
      "/api/v1/languages/profiles",
    );
  }

  async createLanguageProfile(
    payload: CreateLanguageProfilePayload,
  ): Promise<{ data: LanguageProfileDto }> {
    return this.request<{ data: LanguageProfileDto }>(
      "/api/v1/languages/profiles",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  }

  async getLanguageCards(
    languageCode: string,
    dueOnly: boolean = false,
  ): Promise<{ data: VocabularyCardDto[] }> {
    return this.request<{ data: VocabularyCardDto[] }>(
      `/api/v1/languages/${languageCode}/cards?dueOnly=${dueOnly}`,
    );
  }

  async createVocabularyCard(
    payload: CreateVocabularyCardPayload,
  ): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>(
      "/api/v1/languages/cards",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  }

  async updateVocabularyCard(
    cardId: string,
    payload: UpdateVocabularyCardPayload,
  ): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>(
      `/api/v1/languages/cards/${cardId}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
  }

  async deleteVocabularyCard(cardId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/languages/cards/${cardId}`,
      {
        method: "DELETE",
      },
    );
  }

  async reviewVocabularyCard(
    cardId: string,
    result: number,
  ): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>(
      `/api/v1/languages/cards/${cardId}/review`,
      {
        method: "POST",
        body: JSON.stringify({ result }),
      },
    );
  }

  async recordLanguageSession(
    languageCode: string,
    durationMinutes: number,
    activityType: string,
    notes?: string,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/languages/${languageCode}/sessions`,
      {
        method: "POST",
        body: JSON.stringify({ durationMinutes, activityType, notes }),
      },
    );
  }

  // Sports
  async getSportsSummary(): Promise<{ data: SportsSummaryDto }> {
    return this.request<{ data: SportsSummaryDto }>("/api/v1/sports");
  }

  async getSportsAnalytics(
    timeframe: string = "daily",
  ): Promise<{ data: SportsAnalyticsResponse }> {
    return this.request<{ data: SportsAnalyticsResponse }>(
      `/api/v1/sports/analytics?timeframe=${encodeURIComponent(timeframe)}`,
    );
  }

  async getSportsCalendar(
    year?: number,
    month?: number,
  ): Promise<{ data: SportsCalendarResponse }> {
    const q = new URLSearchParams();
    if (year) q.append("year", year.toString());
    if (month) q.append("month", month.toString());
    const query = q.toString() ? `?${q.toString()}` : "";
    return this.request<{ data: SportsCalendarResponse }>(
      `/api/v1/sports/calendar${query}`,
    );
  }

  async recordSportSession(
    payload: CreateSportSessionPayload,
  ): Promise<{ data: SportSessionDto }> {
    return this.request<{ data: SportSessionDto }>("/api/v1/sports/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async updateSportSession(
    sessionId: string,
    payload: CreateSportSessionPayload,
  ): Promise<{ data: SportSessionDto }> {
    const updatePayload = {
      ...payload,
      sessionDate: payload.sessionDate ?? new Date().toISOString(),
    };
    return this.request<{ data: SportSessionDto }>(
      `/api/v1/sports/sessions/${sessionId}`,
      {
        method: "PUT",
        body: JSON.stringify(updatePayload),
      },
    );
  }

  async importHuaweiSportActivities(
    payload: HuaweiSportImportPayload,
  ): Promise<{ data: SportSessionDto[]; count: number }> {
    return this.request<{ data: SportSessionDto[]; count: number }>(
      "/api/v1/sports/import/huawei",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  }

  async deleteSportSession(sessionId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/sports/sessions/${sessionId}`,
      {
        method: "DELETE",
      },
    );
  }

  // Islam
  async getIslamSummary(): Promise<{ data: IslamSummaryDto }> {
    return this.request<{ data: IslamSummaryDto }>("/api/v1/islam/summary");
  }

  async getPrayerTracking(
    from: string,
    to: string,
  ): Promise<{ data: PrayerTrackingDayDto[] }> {
    const query = new URLSearchParams({ from, to });
    return this.request<{ data: PrayerTrackingDayDto[] }>(
      `/api/v1/islam/prayer-tracking?${query.toString()}`,
    );
  }

  async savePrayerTracking(
    payload: UpsertPrayerTrackingPayload,
  ): Promise<{ data: PrayerTrackingDayDto }> {
    return this.request<{ data: PrayerTrackingDayDto }>(
      "/api/v1/islam/prayer-tracking",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
  }

  async getQuranReading(from: string, to: string): Promise<{ data: QuranReadingProgressDayDto[] }> {
    const query = new URLSearchParams({ from, to });
    return this.request<{ data: QuranReadingProgressDayDto[] }>(
      `/api/v1/islam/quran-reading?${query.toString()}`,
    );
  }

  async getQuranReadingProgress(): Promise<{ data: QuranReadingProgressDto }> {
    return this.request<{ data: QuranReadingProgressDto }>("/api/v1/islam/quran-reading/progress");
  }

  async getQuranReadingStart(date: string): Promise<{ data: QuranReadingStartDto }> {
    const query = new URLSearchParams({ date });
    return this.request<{ data: QuranReadingStartDto }>(`/api/v1/islam/quran-reading/start?${query.toString()}`);
  }

  async recordQuranReading(payload: RecordQuranReadingPayload): Promise<{ data: QuranReadingProgressDayDto }> {
    return this.request<{ data: QuranReadingProgressDayDto }>(
      "/api/v1/islam/quran-reading",
      { method: "PUT", body: JSON.stringify(payload) },
    );
  }

  async deleteQuranReading(id: string): Promise<void> {
    await this.request<void>(`/api/v1/islam/quran-reading/${id}`, { method: "DELETE" });
  }

  async addIslamTopic(
    categoryId: string,
    title: string,
    description: string = "",
    order: number = 1,
  ): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(
      `/api/v1/islam/categories/${categoryId}/topics`,
      {
        method: "POST",
        body: JSON.stringify({ title, description, order }),
      },
    );
  }

  async updateIslamTopic(
    categoryId: string,
    topicId: string,
    title: string,
    description: string = "",
    order: number = 1,
  ): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(
      `/api/v1/islam/categories/${categoryId}/topics/${topicId}`,
      {
        method: "PUT",
        body: JSON.stringify({ title, description, order }),
      },
    );
  }

  async deleteIslamTopic(
    categoryId: string,
    topicId: string,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/islam/categories/${categoryId}/topics/${topicId}`,
      {
        method: "DELETE",
      },
    );
  }

  async recordIslamSession(
    payload: CreateIslamSessionPayload,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/islam/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async addIslamNote(
    payload: CreateIslamNotePayload,
  ): Promise<{ data: IslamNoteDto }> {
    return this.request<{ data: IslamNoteDto }>("/api/v1/islam/notes", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async deleteIslamNote(noteId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/islam/notes/${noteId}`, {
      method: "DELETE",
    });
  }

  async getIslamTopicNotes(topicId: string): Promise<{ data: IslamNoteDto[] }> {
    return this.request<{ data: IslamNoteDto[] }>(
      `/api/v1/islam/topics/${topicId}/notes`,
    );
  }

  // Tech & AI Roadmap
  async getTechRoadmap(): Promise<{ data: TechRoadmapSummaryDto }> {
    return this.request<{ data: TechRoadmapSummaryDto }>(
      "/api/v1/tech/roadmap",
    );
  }

  async addTechTopic(
    phaseId: string,
    title: string,
    tag: string = "dev",
    order: number = 1,
  ): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(
      `/api/v1/tech/phases/${phaseId}/topics`,
      {
        method: "POST",
        body: JSON.stringify({ title, tag, order }),
      },
    );
  }

  async updateTechTopic(
    phaseId: string,
    topicId: string,
    title: string,
    tag: string = "dev",
    order: number = 1,
  ): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(
      `/api/v1/tech/phases/${phaseId}/topics/${topicId}`,
      {
        method: "PUT",
        body: JSON.stringify({ title, tag, order }),
      },
    );
  }

  async deleteTechTopic(
    phaseId: string,
    topicId: string,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/tech/phases/${phaseId}/topics/${topicId}`,
      {
        method: "DELETE",
      },
    );
  }

  async updateTechTopicStatus(
    payload: UpdateTopicStatusPayload,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/tech/topics/status", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  async deleteTechProject(projectId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/api/v1/tech/projects/${projectId}`,
      {
        method: "DELETE",
      },
    );
  }

  async recordTechSession(
    payload: RecordTechSessionPayload,
  ): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/tech/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  // Dashboard
  async getHealthSummary(from?: string, to?: string): Promise<{ data: HealthSummary }> {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const suffix = params.size ? `?${params}` : "";
    return this.request<{ data: HealthSummary }>(`/api/v1/health${suffix}`);
  }

  async saveDailySteps(date: string, steps: number): Promise<void> {
    await this.request("/api/v1/health/steps", { method: "PUT", body: JSON.stringify({ date, steps }) });
  }

  async updateHealthStepGoal(stepGoal: number): Promise<void> {
    await this.request("/api/v1/health/settings/step-goal", { method: "PUT", body: JSON.stringify(stepGoal) });
  }

  async addWeightMeasurement(measuredAt: string, weightKg: number, note?: string): Promise<void> {
    await this.request("/api/v1/health/weights", { method: "POST", body: JSON.stringify({ measuredAt, weightKg, note }) });
  }

  async deleteWeightMeasurement(id: string): Promise<void> {
    await this.request(`/api/v1/health/weights/${id}`, { method: "DELETE" });
  }

  async getDashboardSummary(): Promise<{ data: DashboardSummaryDto }> {
    return this.request<{ data: DashboardSummaryDto }>(
      "/api/v1/dashboard/summary",
    );
  }

  // Goals (Sprint 10)
  async getGoals(): Promise<{ data: GoalListResponse }> {
    return this.request<{ data: GoalListResponse }>("/api/v1/goals");
  }

  async createGoal(payload: CreateGoalRequest): Promise<{ data: GoalDto }> {
    return this.request<{ data: GoalDto }>("/api/v1/goals", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async updateGoal(
    id: string,
    payload: UpdateGoalRequest,
  ): Promise<{ data: GoalDto }> {
    return this.request<{ data: GoalDto }>(`/api/v1/goals/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  async deleteGoal(id: string): Promise<void> {
    await this.request<void>(`/api/v1/goals/${id}`, {
      method: "DELETE",
    });
  }

  // Export (Sprint 10)
  async getExportJson(moduleKey?: string): Promise<{ data: ExportSummaryDto }> {
    const q = moduleKey ? `?moduleKey=${encodeURIComponent(moduleKey)}` : "";
    return this.request<{ data: ExportSummaryDto }>(`/api/v1/export/json${q}`);
  }

  // Health
  async getHealth(): Promise<{
    status: string;
    platform: string;
    timestamp: string;
  }> {
    return this.request<{
      status: string;
      platform: string;
      timestamp: string;
    }>("/health");
  }
}

export const apiClient = new ApiClient();

export function configureApiClient(baseUrl: string): void {
  apiClient.configureBaseUrl(baseUrl);
}
