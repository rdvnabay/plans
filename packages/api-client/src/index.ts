import type { StudySession, StudySessionInput, ApiResponse } from "@personalhub/shared";

export interface ExamTopic {
  id: string;
  name: string;
  order: number;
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

export interface RecordReadingSessionPayload {
  newCurrentPage: number;
  durationMinutes: number;
  notes?: string;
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

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = "http://localhost:5000") {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`API Error ${response.status}: ${errorBody}`);
    }

    return response.json();
  }

  // Sessions
  async getSessions(): Promise<ApiResponse<StudySession[]>> {
    return this.request<ApiResponse<StudySession[]>>("/api/v1/sessions");
  }

  async createSession(session: StudySessionInput): Promise<ApiResponse<StudySession>> {
    return this.request<ApiResponse<StudySession>>("/api/v1/sessions", {
      method: "POST",
      body: JSON.stringify(session),
    });
  }

  // Exams
  async getCurriculum(type: string): Promise<{ data: ExamSubject[] }> {
    return this.request<{ data: ExamSubject[] }>(`/api/v1/exams/${type}/curriculum`);
  }

  async getExamSummary(type: string): Promise<{ data: ExamSummaryResponse }> {
    return this.request<{ data: ExamSummaryResponse }>(`/api/v1/exams/${type}/summary`);
  }

  async getExamAnalytics(type: string, timeframe: "daily" | "weekly" | "monthly" | "yearly" = "daily"): Promise<{ data: ExamAnalyticsResponse }> {
    return this.request<{ data: ExamAnalyticsResponse }>(`/api/v1/exams/${type}/analytics?timeframe=${timeframe}`);
  }

  async addExamSubject(type: string, name: string, icon: string = "book"): Promise<{ data: ExamSubject }> {
    return this.request<{ data: ExamSubject }>(`/api/v1/exams/${type}/subjects`, {
      method: "POST",
      body: JSON.stringify({ name, icon }),
    });
  }

  async updateExamSubject(subjectId: string, name: string, icon: string = "book"): Promise<{ data: ExamSubject }> {
    return this.request<{ data: ExamSubject }>(`/api/v1/exams/subjects/${subjectId}`, {
      method: "PUT",
      body: JSON.stringify({ name, icon }),
    });
  }

  async deleteExamSubject(subjectId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/exams/subjects/${subjectId}`, {
      method: "DELETE",
    });
  }

  async addExamTopic(subjectId: string, name: string, order: number = 1): Promise<{ data: ExamTopic }> {
    return this.request<{ data: ExamTopic }>(`/api/v1/exams/subjects/${subjectId}/topics`, {
      method: "POST",
      body: JSON.stringify({ name, order }),
    });
  }

  async updateExamTopic(subjectId: string, topicId: string, name: string, order: number = 1): Promise<{ data: ExamTopic }> {
    return this.request<{ data: ExamTopic }>(`/api/v1/exams/subjects/${subjectId}/topics/${topicId}`, {
      method: "PUT",
      body: JSON.stringify({ name, order }),
    });
  }

  async deleteExamTopic(subjectId: string, topicId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/exams/subjects/${subjectId}/topics/${topicId}`, {
      method: "DELETE",
    });
  }

  // Books
  async getLibrarySummary(): Promise<{ data: LibrarySummaryDto }> {
    return this.request<{ data: LibrarySummaryDto }>("/api/v1/books");
  }

  async getBookById(id: string): Promise<{ data: BookDetailDto }> {
    return this.request<{ data: BookDetailDto }>(`/api/v1/books/${id}`);
  }

  async createBook(payload: CreateBookPayload): Promise<{ data: BookDetailDto }> {
    return this.request<{ data: BookDetailDto }>("/api/v1/books", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async updateBook(id: string, payload: UpdateBookPayload): Promise<{ data: BookDetailDto }> {
    return this.request<{ data: BookDetailDto }>(`/api/v1/books/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  async deleteBook(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/books/${id}`, {
      method: "DELETE",
    });
  }

  async recordReadingSession(id: string, payload: RecordReadingSessionPayload): Promise<{ data: BookDetailDto }> {
    return this.request<{ data: BookDetailDto }>(`/api/v1/books/${id}/sessions`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async addBookNote(id: string, content: string, pageNumber?: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/books/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ content, pageNumber }),
    });
  }

  // Language
  async getLanguageProfiles(): Promise<{ data: LanguageProfileDto[] }> {
    return this.request<{ data: LanguageProfileDto[] }>("/api/v1/languages/profiles");
  }

  async getLanguageCards(languageCode: string, dueOnly: boolean = false): Promise<{ data: VocabularyCardDto[] }> {
    return this.request<{ data: VocabularyCardDto[] }>(`/api/v1/languages/${languageCode}/cards?dueOnly=${dueOnly}`);
  }

  async createVocabularyCard(payload: CreateVocabularyCardPayload): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>("/api/v1/languages/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async updateVocabularyCard(cardId: string, payload: UpdateVocabularyCardPayload): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>(`/api/v1/languages/cards/${cardId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  async deleteVocabularyCard(cardId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/languages/cards/${cardId}`, {
      method: "DELETE",
    });
  }

  async reviewVocabularyCard(cardId: string, result: number): Promise<{ data: VocabularyCardDto }> {
    return this.request<{ data: VocabularyCardDto }>(`/api/v1/languages/cards/${cardId}/review`, {
      method: "POST",
      body: JSON.stringify({ result }),
    });
  }

  async recordLanguageSession(languageCode: string, durationMinutes: number, activityType: string, notes?: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/languages/${languageCode}/sessions`, {
      method: "POST",
      body: JSON.stringify({ durationMinutes, activityType, notes }),
    });
  }

  // Sports
  async getSportsSummary(): Promise<{ data: SportsSummaryDto }> {
    return this.request<{ data: SportsSummaryDto }>("/api/v1/sports");
  }

  async recordSportSession(payload: CreateSportSessionPayload): Promise<{ data: SportSessionDto }> {
    return this.request<{ data: SportSessionDto }>("/api/v1/sports/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async deleteSportSession(sessionId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/sports/sessions/${sessionId}`, {
      method: "DELETE",
    });
  }

  // Islam
  async getIslamSummary(): Promise<{ data: IslamSummaryDto }> {
    return this.request<{ data: IslamSummaryDto }>("/api/v1/islam/summary");
  }

  async addIslamTopic(categoryId: string, title: string, description: string = "", order: number = 1): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(`/api/v1/islam/categories/${categoryId}/topics`, {
      method: "POST",
      body: JSON.stringify({ title, description, order }),
    });
  }

  async updateIslamTopic(categoryId: string, topicId: string, title: string, description: string = "", order: number = 1): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(`/api/v1/islam/categories/${categoryId}/topics/${topicId}`, {
      method: "PUT",
      body: JSON.stringify({ title, description, order }),
    });
  }

  async deleteIslamTopic(categoryId: string, topicId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/islam/categories/${categoryId}/topics/${topicId}`, {
      method: "DELETE",
    });
  }

  async recordIslamSession(payload: CreateIslamSessionPayload): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/islam/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async addIslamNote(payload: CreateIslamNotePayload): Promise<{ data: IslamNoteDto }> {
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
    return this.request<{ data: IslamNoteDto[] }>(`/api/v1/islam/topics/${topicId}/notes`);
  }

  // Tech & AI Roadmap
  async getTechRoadmap(): Promise<{ data: TechRoadmapSummaryDto }> {
    return this.request<{ data: TechRoadmapSummaryDto }>("/api/v1/tech/roadmap");
  }

  async addTechTopic(phaseId: string, title: string, tag: string = "dev", order: number = 1): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(`/api/v1/tech/phases/${phaseId}/topics`, {
      method: "POST",
      body: JSON.stringify({ title, tag, order }),
    });
  }

  async updateTechTopic(phaseId: string, topicId: string, title: string, tag: string = "dev", order: number = 1): Promise<{ data: unknown }> {
    return this.request<{ data: unknown }>(`/api/v1/tech/phases/${phaseId}/topics/${topicId}`, {
      method: "PUT",
      body: JSON.stringify({ title, tag, order }),
    });
  }

  async deleteTechTopic(phaseId: string, topicId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/tech/phases/${phaseId}/topics/${topicId}`, {
      method: "DELETE",
    });
  }

  async updateTechTopicStatus(payload: UpdateTopicStatusPayload): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/tech/topics/status", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  async deleteTechProject(projectId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/tech/projects/${projectId}`, {
      method: "DELETE",
    });
  }

  async recordTechSession(payload: RecordTechSessionPayload): Promise<{ message: string }> {
    return this.request<{ message: string }>("/api/v1/tech/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  // Health
  async getHealth(): Promise<{ status: string; platform: string; timestamp: string }> {
    return this.request<{ status: string; platform: string; timestamp: string }>("/health");
  }
}

export const apiClient = new ApiClient();
