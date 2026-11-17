export interface HealthStepEntry {
  id: string;
  userId: string;
  date: string;
  steps: number;
}
export interface HealthWeightEntry {
  id: string;
  measuredAt: string;
  weightKg: number;
  note?: string | null;
}
export interface HealthSummary {
  steps: HealthStepEntry[];
  weights: HealthWeightEntry[];
  stepGoal: number;
}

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
  "study" | "reading" | "sport" | "language" | "worship" | "work" | "break" | "other";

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
  subjectId: string;
  subjectName: string;
  topicId?: string | null;
  topicName?: string | null;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  durationMinutes: number;
  notes?: string;
}
export interface CreateMockExamInput {
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  scope: MockExamScope;
  title: string;
  takenAt: string;
  durationMinutes: number;
  notes?: string;
  studyNotes?: string;
  reviewTopics?: string;
  results: MockExamResultInput[];
}
export interface MockExamResultDto {
  id: string;
  subjectId: string;
  subjectName: string;
  topicId: string | null;
  topicName: string | null;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  totalCount: number;
  netScore: number;
  durationMinutes: number;
  notes: string | null;
}
export interface MockExamDto {
  id: string;
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  scope: MockExamScope;
  title: string;
  takenAt: string;
  durationMinutes: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  totalNet: number;
  notes: string | null;
  studyNotes: string | null;
  reviewTopics: string | null;
  results: MockExamResultDto[];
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

export interface BookDetailDto {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  progressPercentage: number;
  status: number;
  totalMinutesRead: number;
  sessionCount: number;
  rating: number | null;
  summary: string | null;
  lastReadAt: string | null;
  currentReadingCycle: number;
  readingCycles: ReadingCycleDto[];
  readingSessions: ReadingSessionDto[];
}

export interface BookItemDto {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  progressPercentage: number;
  status: number;
  readingCycleNumber: number;
  rating: number | null;
  updatedAt: string;
}

export interface PagedBooksDto {
  data: BookItemDto[];
  nextCursor: string | null;
}

export interface ListBooksParams {
  query?: string;
  status?: number | string;
  limit?: number;
  cursor?: string;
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
  totalPages: number;
}

export interface UpdateBookPayload {
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: number;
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

export interface SportPlanPreferenceDto {
  id: string;
  branch: string;
  weekdays: number[];
  minutes: number | null;
}

export interface SportsPreferencesDto {
  weeklyMinutesGoal: number | null;
  plans: SportPlanPreferenceDto[];
}

export type UpdateSportsPreferencesPayload = SportsPreferencesDto;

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

export type UpsertPrayerTrackingPayload = Omit<PrayerTrackingDayDto, "updatedAt">;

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

export type CourseEducationLevelDto = "k12" | "university" | "custom";

export interface CourseSettingsDto {
  id: string;
  educationLevel: CourseEducationLevelDto;
  dayStartTime: string;
  lessonDurationMinutes: number;
  breakDurationMinutes: number;
  lunchDurationMinutes: number;
  lunchAfterPeriod: number;
  totalPeriods: number;
  updatedAt: string;
}

export interface CourseDto {
  id: string;
  name: string;
  teacher: string | null;
  room: string | null;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseSlotDto {
  id: string;
  courseId: string;
  courseName: string;
  teacher: string | null;
  room: string | null;
  color: string;
  dayOfWeek: number;
  periodIndex: number;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  isLunchBreakAfter: boolean;
  updatedAt: string;
}

export interface CoursesOverviewDto {
  settings: CourseSettingsDto;
  courses: CourseDto[];
  slots: CourseSlotDto[];
}

export interface UpdateCourseSettingsPayload {
  educationLevel: CourseEducationLevelDto;
  dayStartTime: string;
  lessonDurationMinutes: number;
  breakDurationMinutes: number;
  lunchDurationMinutes: number;
  lunchAfterPeriod: number;
  totalPeriods: number;
}

export interface CreateCoursePayload {
  name: string;
  teacher?: string | null;
  room?: string | null;
  color: string;
}

export interface UpdateCoursePayload {
  name: string;
  teacher?: string | null;
  room?: string | null;
  color: string;
}

export interface UpsertCourseSlotPayload {
  courseId: string;
  dayOfWeek: number;
  periodIndex: number;
}

export type ExamGoalPeriod = "daily" | "weekly" | "monthly" | "overall";
export type ExamGoalMetric = "questions" | "durationMinutes" | "net";
export type ExamGoalScope = "exam" | "subject" | "topic";

export interface ExamGoalDto {
  id: string;
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  period: ExamGoalPeriod;
  metric: ExamGoalMetric;
  scope: ExamGoalScope;
  subjectId: string | null;
  subjectName: string | null;
  topicId: string | null;
  topicName: string | null;
  targetValue: number;
  currentValue: number;
  progressPercent: number;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExamGoalInput {
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  period: ExamGoalPeriod;
  metric: ExamGoalMetric;
  scope: ExamGoalScope;
  subjectId?: string | null;
  topicId?: string | null;
  targetValue: number;
}

export interface UpdateExamGoalInput {
  period: ExamGoalPeriod;
  metric: ExamGoalMetric;
  scope: ExamGoalScope;
  subjectId?: string | null;
  topicId?: string | null;
  targetValue: number;
}
