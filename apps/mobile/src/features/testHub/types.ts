export type BookConceptId = "editorial" | "bento" | "showcase";

export type BookTabId = "reading" | "shelves" | "goals" | "analytics";

export type ShelfFilter = "all" | "reading" | "planned" | "done" | "paused";

export type BookItem = {
  id: string;
  title: string;
  author: string;
  category: "Gelişim" | "Tarih" | "Roman" | "Felsefe";
  status: ShelfFilter;
  currentPage: number;
  totalPages: number;
  pacePerDay: number;
  readingCycle: number;
  rating: number;
  coverIndex: number;
  sessions: BookSession[];
};

export type BookSession = {
  id: string;
  dateLabel: string;
  pageRange: string;
  pagesRead: number;
  durationMinutes: number;
};

export type BookConceptSpec = {
  id: BookConceptId;
  label: string;
  badge: string;
  title: string;
  philosophy: string;
  conceptSummary: string;
  uxHighlight: string;
};
