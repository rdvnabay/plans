import { Input as SharedInput } from "../../shared/ui";
import { useEffect, useMemo, useRef, useState, type DragEvent as ReactDragEvent, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { NavLink } from "react-router-dom";
import { apiClient, type DailyTimelineActivity as ApiTimelineActivity, type DailyTimelineDay, type PrayerTrackingDayDto, type SaveDailyTimelineDayInput, type SportSessionDto } from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { toast } from "sonner";
import { DateInput, Input, Select, TextArea, TimeInput } from "../../shared/ui";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  GripVertical,
  Languages,
  Moon,
  MoveHorizontal,
  Plus,
  Sunrise,
  Sunset,
  Trash2,
} from "lucide-react";

const STORAGE_KEY = "personalhub.daily-timeline.v1";
const PIXELS_PER_HOUR = 88;
const SNAP_MINUTES = 15;

function getStorageKey() {
  const token = sessionStorage.getItem("personalhub.access-token");
  if (!token) return `${STORAGE_KEY}.guest`;

  try {
    const payloadSegment = token.split(".")[1];
    if (!payloadSegment) return `${STORAGE_KEY}.account`;
    const payload = JSON.parse(atob(payloadSegment.replace(/-/g, "+").replace(/_/g, "/"))) as { sub?: string; nameid?: string };
    const userId = payload.sub ?? payload.nameid;
    return userId ? `${STORAGE_KEY}.${encodeURIComponent(userId)}` : `${STORAGE_KEY}.account`;
  } catch {
    return `${STORAGE_KEY}.account`;
  }
}

function readPendingSyncDates(storageKey: string): Set<string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(`${storageKey}.pending-sync`) ?? "[]");
    return Array.isArray(value) ? new Set(value.filter((item): item is string => typeof item === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writePendingSyncDates(storageKey: string, dates: Set<string>) {
  try {
    if (dates.size === 0) localStorage.removeItem(`${storageKey}.pending-sync`);
    else localStorage.setItem(`${storageKey}.pending-sync`, JSON.stringify([...dates]));
  } catch {
    // The visible local day remains available for the current session.
  }
}

const activityTypes = [
  { value: "study", label: "Ders / Çalışma", icon: BookOpen, color: "#2dd4bf" },
  { value: "reading", label: "Okuma", icon: BookOpen, color: "#a78bfa" },
  { value: "sport", label: "Spor", icon: Dumbbell, color: "#34d399" },
  { value: "language", label: "Dil öğrenme", icon: Languages, color: "#60a5fa" },
  { value: "worship", label: "İbadet / Maneviyat", icon: Moon, color: "#fbbf24" },
  { value: "work", label: "İş / Üretim", icon: Activity, color: "#fb923c" },
  { value: "break", label: "Mola / Sosyal", icon: Clock3, color: "#f472b6" },
  { value: "other", label: "Diğer", icon: Activity, color: "#a1a1aa" },
] as const;

type ActivityType = (typeof activityTypes)[number]["value"];
type TimelineActivity = ApiTimelineActivity;
type DayRecord = { wakeTime: string; sleepTime: string; activities: TimelineActivity[] };
type DayRecords = Record<string, DayRecord>;
type ActivityRange = { activity: TimelineActivity; start: number; end: number; lane: number; laneCount: number };
type PointerInteraction =
  | { mode: "create"; anchor: number }
  | { mode: "move" | "resize-start" | "resize-end"; id: string; anchor: number; start: number; end: number };
type ModuleRecord = { id: string; moduleKey: string; moduleName: string; title: string; detail: string; durationMinutes: number; href: string; color: string; linkedBookId?: string; pagesRead?: number };

const moduleMeta: Record<string, { name: string; href: string; color: string }> = {
  exam: { name: "Sınav Hazırlık", href: "/exams", color: "#2dd4bf" },
  library: { name: "Kitap Rafı", href: "/library", color: "#a78bfa" },
  sports: { name: "Spor Takibi", href: "/sports", color: "#34d399" },
  language: { name: "Dil Öğrenme", href: "/language", color: "#60a5fa" },
  islam: { name: "İslami Gelişim", href: "/islam", color: "#fbbf24" },
  tech: { name: "Yazılım", href: "/tech", color: "#fb923c" },
};

const emptyDay = (): DayRecord => ({ wakeTime: "07:00", sleepTime: "23:00", activities: [] });

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function readRecords(): DayRecords {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(getStorageKey()) ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).map(([date, record]) => [date, normalizeDayRecord(record)]));
  } catch {
    return {};
  }
}

function normalizeDayRecord(value: unknown): DayRecord {
  if (!value || typeof value !== "object") return emptyDay();
  const record = value as Partial<DayRecord>;
  const activities = Array.isArray(record.activities) ? record.activities : [];
  return {
    wakeTime: typeof record.wakeTime === "string" ? record.wakeTime.slice(0, 5) : "07:00",
    sleepTime: typeof record.sleepTime === "string" ? record.sleepTime.slice(0, 5) : "23:00",
    activities: activities.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const activity = item as Partial<TimelineActivity>;
      const allowedTypes = activityTypes.map((option) => option.value) as readonly string[];
      if (typeof activity.id !== "string" || typeof activity.title !== "string" ||
          typeof activity.start !== "string" || typeof activity.end !== "string") return [];
      return [{
        id: activity.id,
        title: activity.title,
        type: allowedTypes.includes(activity.type ?? "") ? activity.type! : "other",
        start: activity.start.slice(0, 5),
        end: activity.end.slice(0, 5),
        note: typeof activity.note === "string" ? activity.note : "",
        ...(typeof activity.linkedBookId === "string" ? { linkedBookId: activity.linkedBookId } : {}),
        ...(typeof activity.linkedBookTitle === "string" ? { linkedBookTitle: activity.linkedBookTitle } : {}),
        ...(typeof activity.sourceRecordId === "string" ? { sourceRecordId: activity.sourceRecordId } : {}),
        ...(typeof activity.sourceModuleKey === "string" ? { sourceModuleKey: activity.sourceModuleKey } : {}),
        status: activity.status === "completed" ? "completed" : "planned",
        ...(typeof activity.pagesRead === "number" ? { pagesRead: activity.pagesRead } : {}),
      }];
    }),
  };
}

function toDayRecord(day: DailyTimelineDay): DayRecord {
  return normalizeDayRecord(day);
}

function toSaveInput(day: DayRecord): SaveDailyTimelineDayInput {
  return { wakeTime: day.wakeTime, sleepTime: day.sleepTime, activities: day.activities };
}

function toMinutes(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function toClock(minutes: number) {
  const dayMinutes = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(dayMinutes / 60)).padStart(2, "0")}:${String(dayMinutes % 60).padStart(2, "0")}`;
}

function snapMinutes(minutes: number) {
  return Math.max(0, Math.min(2880, Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES));
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours === 0) return `${remaining} dk`;
  return remaining > 0 ? `${hours} sa ${remaining} dk` : `${hours} sa`;
}

function formatDay(dateKey: string) {
  const year = Number(dateKey.slice(0, 4));
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  return new Date(year, month - 1, day).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getActivityRange(activity: TimelineActivity, wakeMinutes: number, sleepMinutes: number) {
  let start = toMinutes(activity.start);
  let end = toMinutes(activity.end);
  if (end <= start) end += 1440;
  if (sleepMinutes <= wakeMinutes && start < wakeMinutes) {
    start += 1440;
    end += 1440;
  }
  return { start, end };
}

function layoutActivities(activities: TimelineActivity[], wakeMinutes: number, sleepMinutes: number): ActivityRange[] {
  const sorted = activities
    .map((activity) => ({ activity, ...getActivityRange(activity, wakeMinutes, sleepMinutes) }))
    .sort((first, second) => first.start - second.start);
  const laneEnds: number[] = [];
  const positioned = sorted.map((item) => {
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = item.end;
    return { ...item, lane };
  });
  const laneCount = Math.max(1, laneEnds.length);
  return positioned.map((item) => ({ ...item, laneCount }));
}

export function DailyTimeline({ enabledModules }: { enabledModules: string[] }) {
  const storageKey = getStorageKey();
  const [records, setRecords] = useState<DayRecords>(readRecords);
  const recordsRef = useRef(records);
  const storageScopeRef = useRef(storageKey);
  const dirtyDatesRef = useRef(readPendingSyncDates(storageKey));
  const migratedDatesRef = useRef(new Set<string>());
  const saveQueueRef = useRef(new Map<string, Promise<{ data: DailyTimelineDay }>>());
  const [selectedDate, setSelectedDate] = useState(() => localDateKey(new Date()));
  const [isAdding, setIsAdding] = useState(false);
  const [dragEnabled, setDragEnabled] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ActivityType>("study");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [readingStatus, setReadingStatus] = useState<"planned" | "completed">("planned");
  const [pagesRead, setPagesRead] = useState(0);
  const [isSavingActivity, setIsSavingActivity] = useState(false);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [note, setNote] = useState("");
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null);
  const [preview, setPreview] = useState<{ id: string; start: number; end: number } | null>(null);
  const [dragMoved, setDragMoved] = useState(false);
  const [recordFilter, setRecordFilter] = useState("all");
  const [isModuleRecordOverTimeline, setIsModuleRecordOverTimeline] = useState(false);
  const [moduleDropPreview, setModuleDropPreview] = useState<{ title: string; start: number; end: number } | null>(null);
  const [saveFailedDate, setSaveFailedDate] = useState<string | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const interactionRef = useRef<PointerInteraction | null>(null);
  const draggedModuleRecordIdRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const timelineQueryKey = ["daily-timeline-day", storageKey, selectedDate] as const;
  const dailyTimelineQuery = useQuery({
    queryKey: timelineQueryKey,
    queryFn: () => apiClient.getDailyTimelineDay(selectedDate),
    staleTime: 30_000,
  });

  const saveTimelineMutation = useMutation({
    mutationFn: async (input: { date: string; day: DayRecord; suppressErrorToast?: boolean; successMessage?: string }) => {
      const previousSave = saveQueueRef.current.get(input.date);
      const nextSave = (previousSave ? previousSave.catch(() => undefined) : Promise.resolve(undefined))
        .then(() => apiClient.saveDailyTimelineDay(input.date, toSaveInput(input.day)));
      saveQueueRef.current.set(input.date, nextSave);
      try {
        return await nextSave;
      } finally {
        if (saveQueueRef.current.get(input.date) === nextSave) saveQueueRef.current.delete(input.date);
      }
    },
    onSuccess: (response, input) => {
      if (JSON.stringify(recordsRef.current[input.date]) !== JSON.stringify(input.day)) return;
      setSaveFailedDate((failedDate) => failedDate === input.date ? null : failedDate);
      setSaveErrorMessage(null);
      if (input.successMessage) toast.success(input.successMessage);
      const savedDay = toDayRecord(response.data);
      dirtyDatesRef.current.delete(input.date);
      writePendingSyncDates(storageKey, dirtyDatesRef.current);
      migratedDatesRef.current.add(input.date);
      const next = { ...recordsRef.current, [input.date]: savedDay };
      recordsRef.current = next;
      setRecords(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        toast.error("Gün çizelgesi sunucuya kaydedildi ancak bu cihazda önbelleğe alınamadı.");
      }
      queryClient.setQueryData(["daily-timeline-day", storageKey, input.date], response);
    },
    onError: (error, input) => {
      setSaveFailedDate(input.date);
      setSaveErrorMessage(error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.");
      if (!input.suppressErrorToast) {
        const message = error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
        toast.error(`Gün çizelgesi sunucuya kaydedilemedi: ${message}`);
      }
    },
  });
  const saveTimelineDay = saveTimelineMutation.mutate;

  const sessionsQuery = useQuery({
    queryKey: ["daily-timeline-module-sessions"],
    queryFn: () => apiClient.getSessions().then((response) => "data" in response ? response.data : []),
    enabled: enabledModules.some((module) => ["exam", "library", "language", "islam", "tech"].includes(module)),
    staleTime: 60_000,
  });
  const [selectedYear, selectedMonth] = selectedDate.split("-").map(Number);
  const sportsQuery = useQuery({
    queryKey: ["daily-timeline-sports", selectedYear, selectedMonth],
    queryFn: () => apiClient.getSportsCalendar(selectedYear, selectedMonth).then((response) => response.data),
    enabled: enabledModules.includes("sports"),
    staleTime: 60_000,
  });
  const prayerQuery = useQuery({
    queryKey: ["daily-timeline-prayer", selectedDate],
    queryFn: () => apiClient.getPrayerTracking(selectedDate, selectedDate).then((response) => response.data),
    enabled: enabledModules.includes("islam"),
    staleTime: 60_000,
  });
  const libraryQuery = useQuery({
    queryKey: ["library-summary"],
    queryFn: () => apiClient.getLibrarySummary(),
    enabled: enabledModules.includes("library"),
    staleTime: 60_000,
  });
  const libraryBooks = libraryQuery.data?.data.books ?? [];
  const selectedBook = libraryBooks.find((book) => book.id === selectedBookId);

  useEffect(() => {
    if (storageScopeRef.current === storageKey) return;
    storageScopeRef.current = storageKey;
    dirtyDatesRef.current = readPendingSyncDates(storageKey);
    migratedDatesRef.current.clear();
    const scopedRecords = readRecords();
    recordsRef.current = scopedRecords;
    setRecords(scopedRecords);
  }, [storageKey]);

  const serverDay = dailyTimelineQuery.data?.data;
  const day = storageScopeRef.current !== storageKey
    ? emptyDay()
    : serverDay && !dirtyDatesRef.current.has(selectedDate)
    ? toDayRecord(serverDay)
    : records[selectedDate] ?? emptyDay();
  const wakeMinutes = toMinutes(day.wakeTime);
  const sleepMinutes = toMinutes(day.sleepTime) + (toMinutes(day.sleepTime) <= wakeMinutes ? 1440 : 0);
  const sleepDurationMinutes = (wakeMinutes - toMinutes(day.sleepTime) + 1440) % 1440;
  const dayDurationMinutes = sleepMinutes - wakeMinutes;
  const positionedActivities = useMemo(
    () => layoutActivities(day.activities, wakeMinutes, toMinutes(day.sleepTime)),
    [day.activities, day.sleepTime, wakeMinutes],
  );
  const availableTimeRanges = useMemo(() => {
    const ranges = positionedActivities
      .map(({ start, end }) => ({ start: Math.max(wakeMinutes, start), end: Math.min(sleepMinutes, end) }))
      .filter((range) => range.end > range.start)
      .sort((first, second) => first.start - second.start);
    const merged = ranges.reduce<Array<{ start: number; end: number }>>((result, range) => {
      const last = result[result.length - 1];
      if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
      else result.push({ ...range });
      return result;
    }, []);
    const free: Array<{ start: number; end: number }> = [];
    let cursor = wakeMinutes;
    for (const range of merged) {
      if (range.start - cursor >= SNAP_MINUTES) free.push({ start: cursor, end: range.start });
      cursor = Math.max(cursor, range.end);
    }
    if (sleepMinutes - cursor >= SNAP_MINUTES) free.push({ start: cursor, end: sleepMinutes });
    return free;
  }, [positionedActivities, sleepMinutes, wakeMinutes]);
  const plannedActivities = positionedActivities.filter((item) => item.activity.status !== "completed");
  const plannedMinutes = plannedActivities.reduce((total, item) => total + item.end - item.start, 0);
  const rangeStart = Math.max(0, Math.floor(Math.min(wakeMinutes, ...positionedActivities.map((item) => item.start)) / 60) * 60);
  const rangeEnd = Math.min(2880, Math.ceil(Math.max(sleepMinutes, ...positionedActivities.map((item) => item.end)) / 60) * 60);
  const timelineStart = rangeEnd > rangeStart ? rangeStart : rangeStart + 60;
  const timelineEnd = rangeEnd > rangeStart ? rangeEnd : rangeStart + 60;
  const timelineWidth = ((timelineEnd - timelineStart) / 60) * PIXELS_PER_HOUR;
  const timelineHeight = 56 + Math.max(1, ...positionedActivities.map((item) => item.laneCount)) * 58;
  const hourMarks = Array.from({ length: Math.floor((timelineEnd - timelineStart) / 60) + 1 }, (_, index) => timelineStart + index * 60);
  const moduleRecords = useMemo(() => {
    const result: ModuleRecord[] = [];
    const sessions = (sessionsQuery.data ?? []) as StudySession[];
    for (const session of sessions) {
      if (session.moduleType === "sports") continue;
      const module = moduleMeta[session.moduleType];
      if (!module || !enabledModules.includes(session.moduleType) || localDateKey(new Date(session.createdAt)) !== selectedDate) continue;
      const detail = session.moduleType === "exam" && session.correctCount != null
        ? `${session.correctCount} doğru · ${session.incorrectCount ?? 0} yanlış`
        : session.moduleType === "library" && session.endPage != null
          ? `${session.startPage ?? "?"}–${session.endPage}. sayfa`
          : "Modül seansı";
      result.push({ id: `session-${session.id}`, moduleKey: session.moduleType, moduleName: module.name, title: session.subjectName, detail, durationMinutes: session.durationMinutes, href: module.href, color: module.color, ...(session.moduleType === "library" ? { linkedBookId: session.subjectId, pagesRead: session.startPage != null && session.endPage != null ? Math.max(0, session.endPage - session.startPage) : undefined } : {}) });
    }

    const sportsDay = sportsQuery.data?.days.find((item) => item.date === selectedDate);
    const sportsMeta = moduleMeta.sports!;
    for (const session of (sportsDay?.sessions ?? []) as SportSessionDto[]) {
      result.push({ id: `sport-${session.id}`, moduleKey: "sports", moduleName: sportsMeta.name, title: session.branch, detail: session.distanceKm ? `${session.distanceKm} km` : "Antrenman", durationMinutes: session.durationMinutes, href: sportsMeta.href, color: sportsMeta.color });
    }

    const prayer = (prayerQuery.data ?? []).find((item: PrayerTrackingDayDto) => item.date === selectedDate);
    if (prayer && enabledModules.includes("islam")) {
      const checked = Object.entries(prayer).filter(([key, value]) => key !== "date" && key !== "updatedAt" && value === true).length;
      const islamMeta = moduleMeta.islam!;
      if (checked > 0) result.push({ id: `prayer-${selectedDate}`, moduleKey: "islam", moduleName: islamMeta.name, title: "Günlük namaz takibi", detail: `${checked}/14 vakit bölümü tamamlandı`, durationMinutes: 0, href: islamMeta.href, color: islamMeta.color });
    }
    return result.sort((first, second) => first.moduleName.localeCompare(second.moduleName, "tr"));
  }, [enabledModules, prayerQuery.data, selectedDate, sessionsQuery.data, sportsQuery.data]);
  const linkedSourceIds = new Set(day.activities.flatMap((activity) => activity.sourceRecordId ? [activity.sourceRecordId] : []));
  const availableModuleRecords = moduleRecords.filter((record) => !linkedSourceIds.has(record.id));
  const filteredModuleRecords = recordFilter === "all" ? availableModuleRecords : availableModuleRecords.filter((item) => item.moduleKey === recordFilter);
  const moduleMinutes = moduleRecords.reduce((total, item) => total + item.durationMinutes, 0);
  const moduleRecordsFailed = sessionsQuery.isError || sportsQuery.isError || prayerQuery.isError || libraryQuery.isError;

  useEffect(() => {
    if (dailyTimelineQuery.isLoading || dailyTimelineQuery.isError) return;

    const date = selectedDate;
    const legacyDay = recordsRef.current[date];
    const remoteDay = dailyTimelineQuery.data?.data;
    if (dirtyDatesRef.current.has(date)) {
      const pendingDay = recordsRef.current[date];
      if (pendingDay) {
        migratedDatesRef.current.add(date);
        saveTimelineDay({ date, day: pendingDay, suppressErrorToast: true });
      }
      return;
    }
    if (remoteDay) {
      const syncedDay = toDayRecord(remoteDay);
      if (JSON.stringify(recordsRef.current[date]) === JSON.stringify(syncedDay)) {
        migratedDatesRef.current.add(date);
        return;
      }
      const next = { ...recordsRef.current, [date]: syncedDay };
      recordsRef.current = next;
      setRecords(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // The API remains the source of truth when the browser cache is unavailable.
      }
      migratedDatesRef.current.add(date);
      return;
    }

    if (legacyDay && !dirtyDatesRef.current.has(date) && !migratedDatesRef.current.has(date)) {
      migratedDatesRef.current.add(date);
      saveTimelineDay({ date, day: legacyDay });
    }
  }, [dailyTimelineQuery.data, dailyTimelineQuery.isError, dailyTimelineQuery.isLoading, saveTimelineDay, selectedDate, storageKey]);

  useEffect(() => {
    if (!isAdding) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSavingActivity) setIsAdding(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isAdding, isSavingActivity]);

  const updateDay = (updater: (current: DayRecord) => DayRecord, persist = true) => {
    if (storageScopeRef.current !== storageKey || dailyTimelineQuery.isLoading) return recordsRef.current[selectedDate] ?? emptyDay();
    const currentDay = recordsRef.current[selectedDate] ?? (serverDay ? toDayRecord(serverDay) : emptyDay());
    const updatedDay = updater(currentDay);
    const next = { ...recordsRef.current, [selectedDate]: updatedDay };
    recordsRef.current = next;
    setRecords(next);
    dirtyDatesRef.current.add(selectedDate);
    writePendingSyncDates(storageKey, dirtyDatesRef.current);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      toast.error("Gün çizelgesi bu cihazda önbelleğe alınamadı.");
    }
    if (persist) saveTimelineDay({ date: selectedDate, day: updatedDay });
    return updatedDay;
  };

  const persistCurrentDay = () => {
    const currentDay = recordsRef.current[selectedDate];
    if (currentDay) saveTimelineDay({ date: selectedDate, day: currentDay });
  };

  const minuteAt = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return timelineStart;
    return Math.max(timelineStart, Math.min(timelineEnd, snapMinutes(timelineStart + ((clientX - rect.left) / PIXELS_PER_HOUR) * 60)));
  };

  const handleModuleRecordDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsModuleRecordOverTimeline(false);
    setModuleDropPreview(null);
    draggedModuleRecordIdRef.current = null;
    if (dailyTimelineQuery.isLoading || storageScopeRef.current !== storageKey) return;
    const recordId = event.dataTransfer.getData("application/x-personalhub-module-record");
    const record = moduleRecords.find((item) => item.id === recordId);
    if (!record || linkedSourceIds.has(record.id)) return;

    const duration = record.durationMinutes > 0
      ? Math.min(1440, Math.max(SNAP_MINUTES, Math.ceil(record.durationMinutes / SNAP_MINUTES) * SNAP_MINUTES))
      : 30;
    const startMinute = Math.min(2880 - duration, minuteAt(event.clientX));
    const typeByModule: Record<string, ActivityType> = {
      exam: "study", library: "reading", sports: "sport", language: "language", islam: "worship", tech: "study",
    };
    const activity: TimelineActivity = {
      id: crypto.randomUUID(),
      title: record.title,
      type: typeByModule[record.moduleKey] ?? "other",
      start: toClock(startMinute),
      end: toClock(startMinute + duration),
      note: record.detail,
      status: "completed",
      sourceRecordId: record.id,
      sourceModuleKey: record.moduleKey,
      ...(record.linkedBookId ? { linkedBookId: record.linkedBookId, linkedBookTitle: record.title } : {}),
      ...(record.pagesRead != null ? { pagesRead: record.pagesRead } : {}),
    };
    const updatedDay = updateDay((current) => ({ ...current, activities: [...current.activities, activity] }), false);
    saveTimelineMutation.mutate({ date: selectedDate, day: updatedDay, successMessage: `${record.title} günlük akışa eklendi.` });
  };

  const handleModuleRecordDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsModuleRecordOverTimeline(true);
    const record = moduleRecords.find((item) => item.id === draggedModuleRecordIdRef.current);
    if (!record) return;
    const duration = record.durationMinutes > 0
      ? Math.min(1440, Math.max(SNAP_MINUTES, Math.ceil(record.durationMinutes / SNAP_MINUTES) * SNAP_MINUTES))
      : 30;
    const startMinute = Math.min(2880 - duration, minuteAt(event.clientX));
    setModuleDropPreview({ title: record.title, start: startMinute, end: startMinute + duration });
  };

  const openAddForm = (rangeStartMinute: number, rangeEndMinute: number) => {
    if (dailyTimelineQuery.isLoading || storageScopeRef.current !== storageKey) return;
    setStart(toClock(rangeStartMinute));
    setEnd(toClock(rangeEndMinute));
    setTitle("");
    setNote("");
    setSelectedBookId("");
    setReadingStatus("planned");
    setPagesRead(0);
    setIsAdding(true);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !dragEnabled || dailyTimelineQuery.isLoading || storageScopeRef.current !== storageKey) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest("[data-ignore-drag]")) return;

    const minute = minuteAt(event.clientX);
    const activityElement = target.closest<HTMLElement>("[data-timeline-id]");
    if (activityElement) {
      const activity = day.activities.find((item) => item.id === activityElement.dataset.timelineId);
      if (!activity) return;
      const activityRange = getActivityRange(activity, wakeMinutes, toMinutes(day.sleepTime));
      const resizeMode = target.closest<HTMLElement>("[data-resize-mode]")?.dataset.resizeMode;
      interactionRef.current = {
        mode: resizeMode === "start" ? "resize-start" : resizeMode === "end" ? "resize-end" : "move",
        id: activity.id,
        anchor: minute,
        ...activityRange,
      };
      setDragMoved(false);
    } else {
      interactionRef.current = { mode: "create", anchor: minute };
      setSelection({ start: minute, end: minute });
      setDragMoved(false);
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    const minute = minuteAt(event.clientX);
    if (Math.abs(minute - interaction.anchor) >= SNAP_MINUTES) setDragMoved(true);

    if (interaction.mode === "create") {
      setSelection({ start: Math.min(interaction.anchor, minute), end: Math.max(interaction.anchor, minute) });
      return;
    }

    const difference = minute - interaction.anchor;
    if (interaction.mode === "move") {
      const duration = interaction.end - interaction.start;
      const movedStart = Math.max(0, Math.min(2880 - duration, snapMinutes(interaction.start + difference)));
      setPreview({ id: interaction.id, start: movedStart, end: movedStart + duration });
    } else if (interaction.mode === "resize-start") {
      setPreview({ id: interaction.id, start: Math.max(0, Math.min(interaction.end - SNAP_MINUTES, snapMinutes(interaction.start + difference))), end: interaction.end });
    } else {
      setPreview({ id: interaction.id, start: interaction.start, end: Math.max(interaction.start + SNAP_MINUTES, Math.min(2880, snapMinutes(interaction.end + difference))) });
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    interactionRef.current = null;

    if (interaction.mode === "create") {
      const endMinute = minuteAt(event.clientX);
      const selectedStart = Math.min(interaction.anchor, endMinute);
      const selectedEnd = Math.max(interaction.anchor, endMinute);
      setSelection(null);
      if (selectedEnd - selectedStart >= SNAP_MINUTES) openAddForm(selectedStart, selectedEnd);
      return;
    }

    const nextRange = preview;
    setPreview(null);
    if (!nextRange || nextRange.id !== interaction.id || !dragMoved) return;
    updateDay((current) => ({
      ...current,
      activities: current.activities.map((activity) => activity.id === interaction.id
        ? { ...activity, start: toClock(nextRange.start), end: toClock(nextRange.end) }
        : activity),
    }));
  };

  const handlePointerCancel = () => {
    interactionRef.current = null;
    setSelection(null);
    setPreview(null);
  };

  const moveDate = (amount: number) => {
    const year = Number(selectedDate.slice(0, 4));
    const month = Number(selectedDate.slice(5, 7));
    const dayOfMonth = Number(selectedDate.slice(8, 10));
    setSelectedDate(localDateKey(new Date(year, month - 1, dayOfMonth + amount)));
    setIsAdding(false);
  };

  const saveActivity = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end) + (toMinutes(end) <= startMinutes ? 1440 : 0);
    if (endMinutes - startMinutes < SNAP_MINUTES || endMinutes - startMinutes > 1440) {
      toast.error("Etkinlik süresi 15 dakika ile 24 saat arasında olmalı.");
      return;
    }

    const linkedBook = type === "reading" ? selectedBook : undefined;
    if (linkedBook && readingStatus === "completed") {
      const remainingPages = Math.max(0, linkedBook.totalPages - linkedBook.currentPage);
      if (pagesRead < 1 || pagesRead > remainingPages) {
        toast.error(`Okunan sayfa 1 ile ${remainingPages} arasında olmalı.`);
        return;
      }
    }

    setIsSavingActivity(true);
    let readingSessionSaved = false;
    try {
      if (linkedBook && readingStatus === "completed") {
        const durationMinutes = Math.max(1, endMinutes - startMinutes);
        await apiClient.recordReadingSession(linkedBook.id, {
          startPage: linkedBook.currentPage,
          endPage: linkedBook.currentPage + pagesRead,
          newCurrentPage: linkedBook.currentPage + pagesRead,
          durationMinutes,
          notes: note.trim() || undefined,
          sessionDate: new Date(`${selectedDate}T12:00:00`).toISOString(),
        });
        readingSessionSaved = true;
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["library-summary"] }),
          queryClient.invalidateQueries({ queryKey: ["study-sessions"] }),
          queryClient.invalidateQueries({ queryKey: ["daily-timeline-module-sessions"] }),
        ]);
      }

    } catch (error) {
      const message = error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
      toast.error(`Kitap okuma seansı kaydedilemedi: ${message}`);
      setIsSavingActivity(false);
      return;
    }

    const updatedDay = updateDay((current) => ({
        ...current,
        activities: [...current.activities, { id: crypto.randomUUID(), title: title.trim(), type, start, end, note: note.trim(), status: linkedBook && readingStatus === "completed" ? "completed" : "planned", ...(linkedBook ? { linkedBookId: linkedBook.id, linkedBookTitle: linkedBook.title } : {}), ...(linkedBook && readingStatus === "completed" ? { pagesRead } : {}) }],
      }), false);
    try {
      await saveTimelineMutation.mutateAsync({ date: selectedDate, day: updatedDay, suppressErrorToast: true });
      setIsAdding(false);
      toast.success(linkedBook && readingStatus === "completed" ? `Okuma seansı kaydedildi: ${pagesRead} sayfa.` : linkedBook ? `“${linkedBook.title}” okuma planı çizelgeye eklendi.` : "Etkinlik çizelgeye eklendi.");
    } catch {
      if (readingSessionSaved) {
        setIsAdding(false);
        toast.error("Kitap seansı kaydedildi; zaman çizelgesi bu cihazda tutuluyor ve tekrar açıldığında eşitlenecek.");
      } else {
        toast.error("Gün çizelgesi kaydedilemedi. Bu cihazdaki kopya korunuyor; tekrar deneyebilirsiniz.");
      }
    } finally {
      setIsSavingActivity(false);
    }
  };

  const adjustDateInput = (value: string) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) setSelectedDate(value);
  };

  const wakeLeft = ((wakeMinutes - timelineStart) / 60) * PIXELS_PER_HOUR;
  const sleepLeft = ((sleepMinutes - timelineStart) / 60) * PIXELS_PER_HOUR;
  const selectionLeft = selection ? ((selection.start - timelineStart) / 60) * PIXELS_PER_HOUR : 0;
  const selectionWidth = selection ? Math.max(4, ((selection.end - selection.start) / 60) * PIXELS_PER_HOUR) : 0;

  return (
    <section aria-labelledby="daily-timeline-title" className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300"><Activity className="h-5 w-5" /></span>
          <div className="min-w-0">
            <h2 id="daily-timeline-title" className="text-sm font-semibold text-zinc-100">Günüm nasıl geçti?</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">Saat çizelgesinde gün içindeki akışınızı görün ve düzenleyin. {dailyTimelineQuery.isLoading ? "Yükleniyor…" : dailyTimelineQuery.isError ? "Sunucuya erişilemiyor; cihaz kopyası kullanılıyor." : saveTimelineMutation.isPending ? "Kaydediliyor…" : saveTimelineMutation.isError ? "Eşitleme başarısız; cihaz kopyası korundu." : "Hesabınıza kaydedilir."}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-1">
          <button type="button" aria-label="Önceki gün" onClick={() => moveDate(-1)} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-white"><ChevronLeft className="h-4 w-4" /></button>
          <DateInput aria-label="Çizelge tarihi" value={selectedDate} onChange={(event) => adjustDateInput(event.target.value)} controlSize="sm" className="h-8 w-[132px] min-h-0 border-0 bg-transparent px-1 text-[11px] text-zinc-200" />
          <button type="button" aria-label="Sonraki gün" onClick={() => moveDate(1)} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-white"><ChevronRight className="h-4 w-4" /></button>
          <button type="button" onClick={() => setSelectedDate(localDateKey(new Date()))} className="mr-1 rounded-md px-2 py-1.5 text-[10px] font-medium text-teal-300 hover:bg-teal-400/10">Bugün</button>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium capitalize text-zinc-400">{formatDay(selectedDate)}</p>
            <button type="button" aria-pressed={dragEnabled} onClick={() => setDragEnabled((enabled) => !enabled)} className={`inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-[11px] font-medium transition ${dragEnabled ? "border-teal-500/40 bg-teal-500/10 text-teal-200" : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"}`}>
              <MoveHorizontal className="h-3.5 w-3.5" />{dragEnabled ? "Düzenleme açık" : "Zamanı sürükleyerek düzenle"}
            </button>
          </div>
          {saveFailedDate === selectedDate && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2"><p className="text-[11px] text-amber-200">Sunucu kaydı başarısız; cihaz kopyası saklandı.{saveErrorMessage ? ` ${saveErrorMessage}` : ""}</p><button type="button" onClick={persistCurrentDay} disabled={saveTimelineMutation.isPending} className="rounded-md border border-amber-500/30 px-2.5 py-1 text-[10px] font-medium text-amber-100 hover:bg-amber-500/10 disabled:opacity-50">{saveTimelineMutation.isPending ? "Kaydediliyor…" : "Tekrar dene"}</button></div>}

          <div className="overflow-x-auto rounded-xl border border-zinc-800/90 bg-zinc-950/30">
            <div
              ref={canvasRef}
              role="group"
              aria-label="Yatay günlük zaman çizelgesi. Boş alanda soldan sağa sürükleyerek etkinlik saati seçin."
              className={`relative select-none transition-colors ${isModuleRecordOverTimeline ? "bg-teal-500/5 ring-2 ring-inset ring-teal-400/60" : ""}`}
              style={{ width: timelineWidth, height: timelineHeight, touchAction: dragEnabled ? "none" : "pan-x", cursor: selection ? "ew-resize" : undefined }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onDragOver={handleModuleRecordDragOver}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { setIsModuleRecordOverTimeline(false); setModuleDropPreview(null); } }}
              onDrop={handleModuleRecordDrop}
            >
              <div className="absolute inset-x-0 top-0 flex h-8 border-b border-zinc-800 bg-zinc-950/90">
                {hourMarks.map((minute) => (
                  <div key={minute} className="absolute top-0 h-full border-l border-zinc-800/80 pl-1.5 pt-2 text-[10px] tabular-nums text-zinc-500" style={{ left: ((minute - timelineStart) / 60) * PIXELS_PER_HOUR }}>
                    {toClock(minute)}{minute >= 1440 ? " +1" : ""}
                  </div>
                ))}
                <span className="absolute right-2 top-2 text-[9px] uppercase tracking-wider text-zinc-600">Saat →</span>
              </div>

              {hourMarks.map((minute, index) => (
                <div key={minute} className="pointer-events-none absolute bottom-0 top-8 border-l border-zinc-800/65" style={{ left: ((minute - timelineStart) / 60) * PIXELS_PER_HOUR, height: timelineHeight - 32 }}>
                  {index < hourMarks.length - 1 && <span className="absolute bottom-0 top-0 left-1/2 border-l border-dashed border-zinc-800/30" />}
                </div>
              ))}

              {wakeLeft >= 0 && wakeLeft <= timelineWidth && <div className="pointer-events-none absolute bottom-0 top-8 z-[1] border-l border-amber-400/70" style={{ left: wakeLeft }}><span className="absolute left-1 top-1 rounded bg-zinc-950 px-1.5 py-0.5 text-[9px] font-medium whitespace-nowrap text-amber-200">Uyanış {day.wakeTime}</span></div>}
              {sleepLeft >= 0 && sleepLeft <= timelineWidth && <div className="pointer-events-none absolute bottom-0 top-8 z-[1] border-l border-indigo-400/70" style={{ left: sleepLeft }}><span className="absolute bottom-1 left-1 rounded bg-zinc-950 px-1.5 py-0.5 text-[9px] font-medium whitespace-nowrap text-indigo-200">Yatış {day.sleepTime}{sleepMinutes >= 1440 ? " (+1)" : ""}</span></div>}

              {positionedActivities.map((item) => {
                const visibleStart = preview?.id === item.activity.id ? preview.start : item.start;
                const visibleEnd = preview?.id === item.activity.id ? preview.end : item.end;
                const config = activityTypes.find((activityType) => activityType.value === item.activity.type) ?? activityTypes[7];
                const Icon = config.icon;
                const left = ((visibleStart - timelineStart) / 60) * PIXELS_PER_HOUR;
                const width = Math.max(18, ((visibleEnd - visibleStart) / 60) * PIXELS_PER_HOUR);
                const top = 46 + item.lane * 58;
                return (
                  <div
                    key={item.activity.id}
                    data-timeline-id={item.activity.id}
                    title={`${item.activity.title} · ${toClock(visibleStart)}–${toClock(visibleEnd)}`}
                    className={`absolute z-[2] overflow-hidden rounded-lg border px-2 py-1.5 shadow-sm transition-shadow ${preview?.id === item.activity.id ? "z-[4] shadow-lg ring-1 ring-white/20" : "hover:brightness-110"}`}
                    style={{ top, height: 44, left: left + 2, width: width - 4, backgroundColor: `${config.color}18`, borderColor: `${config.color}55`, color: config.color }}
                  >
                    <span data-resize-mode="start" aria-label="Etkinlik başlangıcını sürükleyerek değiştir" className="absolute inset-y-0 left-0 z-[3] w-2 cursor-ew-resize" />
                    {width >= 65 ? <div className="flex min-w-0 items-start gap-1.5">
                      <Icon className="mt-0.5 h-3 w-3 shrink-0" />
                      <div className="min-w-0 flex-1 cursor-grab active:cursor-grabbing">
                        <p className="truncate text-[10px] font-semibold leading-tight">{item.activity.title}</p>
                        {width >= 105 && <p className="mt-0.5 whitespace-nowrap text-[9px] opacity-75">{toClock(visibleStart)}–{toClock(visibleEnd)}</p>}
                      </div>
                      {width >= 130 && <button type="button" data-ignore-drag title="Akıştan kaldır" aria-label={`${item.activity.title} kaydını akıştan kaldır`} onPointerDown={(event) => event.stopPropagation()} onClick={() => updateDay((current) => ({ ...current, activities: current.activities.filter((activity) => activity.id !== item.activity.id) }))} className="relative z-[4] inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-current/60 hover:bg-black/20 hover:text-current"><Trash2 className="h-3 w-3" /></button>}
                    </div> : <Icon className="ml-1 mt-1 h-3 w-3" />}
                    {width >= 64 && <span data-resize-mode="end" aria-label="Etkinlik bitişini sürükleyerek değiştir" className="absolute inset-y-0 right-0 z-[3] w-2 cursor-ew-resize" />}
                  </div>
                );
              })}

              {moduleDropPreview && <div className="pointer-events-none absolute bottom-1 top-8 z-[6] overflow-hidden rounded-lg border-2 border-dashed border-violet-300 bg-violet-400/25 shadow-[0_0_0_2px_rgba(0,0,0,0.35)]" style={{ left: ((moduleDropPreview.start - timelineStart) / 60) * PIXELS_PER_HOUR + 2, width: Math.max(24, ((moduleDropPreview.end - moduleDropPreview.start) / 60) * PIXELS_PER_HOUR - 4) }}><span className="absolute left-1 top-1 rounded bg-zinc-950/90 px-1.5 py-1 text-[10px] font-semibold tabular-nums text-violet-100">{moduleDropPreview.title} · {toClock(moduleDropPreview.start)}–{toClock(moduleDropPreview.end)}</span></div>}
              {selection && <div className="pointer-events-none absolute bottom-1 top-8 z-[5] rounded-lg border border-dashed border-teal-300 bg-teal-400/20" style={{ left: selectionLeft, width: selectionWidth }}><span className="absolute left-1 top-1 rounded bg-zinc-950/80 px-1.5 py-0.5 text-[9px] font-medium text-teal-100">{toClock(selection.start)}–{toClock(selection.end)}</span></div>}
              {positionedActivities.length === 0 && !selection && <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-dashed border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center"><p className="whitespace-nowrap text-xs font-medium text-zinc-400">Henüz etkinlik eklenmedi</p><p className="mt-1 whitespace-nowrap text-[10px] text-zinc-600">Saat aralığı seçmek için yatayda sürükleyin.</p></div>}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-600">
            <span>{dragEnabled ? "Boş alanda sürükleyip etkinlik aralığı seçin; blokları taşıyın veya kenarlarından süreyi ayarlayın." : "Aralık seçmek için sürükleme modunu açın. Blokları taşıyıp kenarlarından süreyi ayarlayabilirsiniz."}</span>
            <div className="flex items-center gap-3"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-amber-300" />Uyanış</span><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-indigo-300" />Yatış</span></div>
          </div>

          {positionedActivities.length > 0 && <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800/80">
            <div className="flex items-center justify-between border-b border-zinc-800/80 px-3 py-2"><h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Gün planı</h3><span className="text-[10px] text-zinc-600">{positionedActivities.length} plan</span></div>
            <ul className="divide-y divide-zinc-800/70">
              {positionedActivities.map(({ activity, start: startMinute, end: endMinute }) => {
                const category = activityTypes.find((item) => item.value === activity.type) ?? activityTypes[7];
                const Icon = category.icon;
                return <li key={activity.id} className="flex items-center gap-2.5 px-3 py-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" style={{ color: category.color, backgroundColor: `${category.color}18` }}><Icon className="h-3.5 w-3.5" /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-medium text-zinc-300">{activity.title}</span><span className="block truncate text-[10px] text-zinc-600">{activity.linkedBookTitle ? `Kitap Rafı · ${activity.linkedBookTitle}` : category.label}</span></span>
                  <span className="shrink-0 text-right text-[10px] tabular-nums text-zinc-400">{toClock(startMinute)}–{toClock(endMinute)}<span className="block text-zinc-600">{formatDuration(endMinute - startMinute)}</span></span>
                  {activity.status === "completed" && <span className="shrink-0 rounded-md bg-emerald-500/10 px-1.5 py-1 text-[9px] font-medium text-emerald-300">Tamamlandı{activity.pagesRead ? ` · ${activity.pagesRead} syf.` : ""}</span>}
                  {activity.linkedBookId && <NavLink to="/library" aria-label={`${activity.linkedBookTitle} kitabını Kitap Rafı'nda aç`} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[10px] text-violet-300 hover:bg-violet-500/10"><BookOpen className="h-3 w-3" /><span className="hidden sm:inline">Kitap</span></NavLink>}
                  <button type="button" title={activity.sourceRecordId ? "Akıştan kaldır" : "Planı sil"} aria-label={activity.sourceRecordId ? `${activity.title} kaydını akıştan kaldır` : `${activity.title} planını sil`} onClick={() => updateDay((current) => ({ ...current, activities: current.activities.filter((item) => item.id !== activity.id) }))} className={`inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2 transition ${activity.sourceRecordId ? "text-rose-300 hover:bg-rose-500/10" : "w-8 text-zinc-600 hover:bg-rose-500/10 hover:text-rose-300"}`}><Trash2 className="h-3.5 w-3.5" />{activity.sourceRecordId && <span className="text-[10px]">Akıştan kaldır</span>}</button>
                </li>;
              })}
            </ul>
          </div>}

          <section aria-labelledby="module-records-title" className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 id="module-records-title" className="text-xs font-semibold text-zinc-200">Modül kayıtları</h3>
                <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">Bir kaydı sürükleyip saat çizelgesine bırakın. Kayıt, bıraktığınız saatte tamamlanmış etkinlik olarak görünür.</p>
              </div>
              {moduleRecords.length > 0 && <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modül kaydı filtresi">
                <button type="button" onClick={() => setRecordFilter("all")} className={`rounded-md px-2 py-1 text-[10px] ${recordFilter === "all" ? "bg-zinc-700 text-white" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"}`}>Tümü</button>
                {[...new Set(moduleRecords.map((item) => item.moduleKey))].map((key) => <button key={key} type="button" onClick={() => setRecordFilter(key)} className={`rounded-md px-2 py-1 text-[10px] ${recordFilter === key ? "bg-zinc-700 text-white" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"}`}>{moduleMeta[key]?.name ?? key}</button>)}
              </div>}
            </div>
            {moduleRecordsFailed && <p role="status" className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[10px] text-amber-200">Bazı modül kayıtları alınamadı. İlgili modül sayfasını açarak bağlantıyı kontrol edin.</p>}
            {sessionsQuery.isLoading || sportsQuery.isLoading || prayerQuery.isLoading ? <p className="mt-3 text-[11px] text-zinc-500">Modül kayıtları yükleniyor…</p> : filteredModuleRecords.length === 0 ? <div className="mt-3 rounded-lg border border-dashed border-zinc-800 px-3 py-4 text-center"><p className="text-[11px] font-medium text-zinc-400">{moduleRecords.length > 0 ? "Günün modül kayıtları akışa eklendi" : "Bu gün için modül kaydı yok"}</p><p className="mt-1 text-[10px] text-zinc-600">{moduleRecords.length > 0 ? "Başka bir kayıt eklemek için modülde yeni kayıt oluşturun." : "Bir modülde seans veya günlük namaz kaydı eklediğinizde burada görünür."}</p></div> : <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {filteredModuleRecords.map((record) => {
                const Icon = moduleMeta[record.moduleKey]?.name === "Kitap Rafı" ? BookOpen : record.moduleKey === "sports" ? Dumbbell : record.moduleKey === "islam" ? Moon : record.moduleKey === "language" ? Languages : Activity;
                return <li key={record.id} draggable onDragStart={(event) => { draggedModuleRecordIdRef.current = record.id; event.dataTransfer.setData("application/x-personalhub-module-record", record.id); event.dataTransfer.effectAllowed = "copy"; }} onDragEnd={() => { draggedModuleRecordIdRef.current = null; setIsModuleRecordOverTimeline(false); setModuleDropPreview(null); }} className="group flex min-w-0 cursor-grab items-center gap-2.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-2.5 transition hover:border-teal-500/40 hover:bg-zinc-900 active:cursor-grabbing">
                  <GripVertical className="h-4 w-4 shrink-0 text-zinc-600" />
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ color: record.color, backgroundColor: `${record.color}18` }}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-medium text-zinc-200">{record.title}</span><span className="mt-0.5 block truncate text-[10px] text-zinc-500">{record.moduleName} · {record.detail}</span></span>
                  {record.durationMinutes > 0 && <span className="shrink-0 text-[10px] tabular-nums text-zinc-400">{formatDuration(record.durationMinutes)}</span>}
                  <NavLink to={record.href} aria-label={`${record.moduleName} kaydını aç`} draggable={false} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-600 transition hover:bg-zinc-800 hover:text-zinc-300"><ArrowUpRight className="h-3.5 w-3.5" /></NavLink>
                </li>;
              })}
            </ul>}
          </section>

          {!isAdding && <button type="button" disabled={dailyTimelineQuery.isLoading} onClick={() => openAddForm(toMinutes("09:00"), toMinutes("10:00"))} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-800 px-3 text-xs font-medium text-zinc-300 transition hover:border-teal-500/40 hover:bg-teal-500/5 hover:text-teal-200 disabled:cursor-wait disabled:opacity-50"><Plus className="h-3.5 w-3.5" />Etkinlik ekle</button>}
        </div>

        <aside className="grid grid-cols-2 gap-2 xl:grid-cols-1 xl:content-start">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5"><p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Günlük özet</p><p className="mt-2 text-lg font-semibold text-zinc-100">{plannedActivities.length + moduleRecords.length} <span className="text-xs font-normal text-zinc-500">kayıt</span></p><p className="mt-0.5 text-[11px] text-zinc-500">{formatDuration(plannedMinutes)} plan · {formatDuration(moduleMinutes)} modül kaydı</p><p className="mt-1 text-[11px] text-zinc-400">Günün süresi {formatDuration(dayDurationMinutes)}</p></div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5"><p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Güne başlama</p><div className="mt-2 flex items-center gap-2"><Sunrise className="h-4 w-4 text-amber-300" /><TimeInput aria-label="Uyanma saati" disabled={dailyTimelineQuery.isLoading} value={day.wakeTime} onChange={(event) => updateDay((current) => ({ ...current, wakeTime: event.target.value }), false)} onBlur={persistCurrentDay} accent="amber" controlSize="sm" className="h-8 min-h-0 min-w-0 w-auto border-0 bg-transparent px-1 text-lg font-semibold tabular-nums text-amber-200" /></div><p className="mt-0.5 text-[11px] text-zinc-500">Uyanış</p></div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5"><p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Günü tamamlama</p><div className="mt-2 flex items-center gap-2"><Sunset className="h-4 w-4 text-indigo-300" /><TimeInput aria-label="Günü tamamlama saati" disabled={dailyTimelineQuery.isLoading} value={day.sleepTime} onChange={(event) => updateDay((current) => ({ ...current, sleepTime: event.target.value }), false)} onBlur={persistCurrentDay} accent="indigo" controlSize="sm" className="h-8 min-h-0 min-w-0 w-auto border-0 bg-transparent px-1 text-lg font-semibold tabular-nums text-indigo-200" /></div><p className="mt-0.5 text-[11px] text-zinc-500">Yatış · uyku {formatDuration(sleepDurationMinutes)}</p></div>
          <div className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5 xl:col-span-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Boş zaman aralıkları</p>
            <p className="mt-1 text-[10px] text-zinc-600">Boşluğu seçin; 1 saatlik öneri formda düzenlenebilir.</p>
            <div className="mt-2 flex flex-wrap gap-1.5 xl:flex-col">
              {availableTimeRanges.length === 0 ? <span className="text-[10px] text-zinc-500">15 dakikadan uzun boş aralık yok.</span> : availableTimeRanges.map((range) => <button key={`${range.start}-${range.end}`} type="button" onClick={() => openAddForm(range.start, Math.min(range.start + 60, range.end))} className="rounded-md border border-zinc-800 px-2 py-1.5 text-left text-[10px] tabular-nums text-teal-200 transition hover:border-teal-500/40 hover:bg-teal-500/5">{toClock(range.start)}{range.start >= 1440 ? " (+1)" : ""}–{toClock(range.end)}{range.end >= 1440 ? " (+1)" : ""} · {formatDuration(range.end - range.start)} boş</button>)}
            </div>
          </div>
          <p className="col-span-2 text-[10px] leading-relaxed text-zinc-600 xl:col-span-1">Gün planı hesabınızda saklanır. Tamamlanan modül kayıtları kendi modüllerinden alınır.</p>
        </aside>
      </div>

      {isAdding && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSavingActivity) setIsAdding(false); }}>
        <div role="dialog" aria-modal="true" aria-labelledby="daily-activity-modal-title" className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl">
          <form ref={formRef} onSubmit={saveActivity} className="space-y-4 p-4 sm:p-5">
            <header className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
              <div><h3 id="daily-activity-modal-title" className="text-sm font-semibold text-zinc-100">Gün etkinliği</h3><p className="mt-1 text-[11px] text-zinc-500">{formatDay(selectedDate)} · {start}–{end} · {formatDuration(Math.max(0, toMinutes(end) - toMinutes(start) + (toMinutes(end) <= toMinutes(start) ? 1440 : 0)))}</p></div>
              <button type="button" disabled={isSavingActivity} onClick={() => setIsAdding(false)} className="rounded-lg px-2.5 py-1.5 text-[11px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50">Kapat</button>
            </header>

            <fieldset>
              <legend className="mb-2 text-[11px] font-medium text-zinc-300">Bu zaman aralığında hangi modülde çalışacaksınız?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {activityTypes.map((item) => {
                  const Icon = item.icon;
                  const isSelected = type === item.value;
                  return <button key={item.value} type="button" aria-pressed={isSelected} onClick={() => { setType(item.value); if (item.value !== "reading") { if (selectedBookId) setTitle(""); setSelectedBookId(""); setReadingStatus("planned"); } }} className={`flex min-h-12 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[10px] transition ${isSelected ? "border-teal-500/50 bg-teal-500/10 text-teal-100 ring-1 ring-teal-500/20" : "border-zinc-800 bg-zinc-950/50 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"}`}><Icon className="h-4 w-4 shrink-0" style={{ color: item.color }} /><span className="leading-tight">{item.label}</span></button>;
                })}
              </div>
            </fieldset>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-[10px] text-zinc-500 sm:col-span-2">Etkinlik adı<SharedInput autoFocus required maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} placeholder={type === "reading" ? "Kitap veya okuma hedefi" : "Etkinliğin adı"} className="h-10 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-teal-500" /></label>
              {type === "reading" && <div className="space-y-2 sm:col-span-2">
                <label htmlFor="timeline-book-select" className="block text-[10px] text-zinc-500">Kitap Rafı’ndan kitap seçin</label>
                <Select id="timeline-book-select" value={selectedBookId} onChange={(event) => { const bookId = event.target.value; setSelectedBookId(bookId); setPagesRead(0); const book = libraryBooks.find((item) => item.id === bookId); if (book) setTitle(book.title); }} disabled={libraryQuery.isLoading || libraryQuery.isError || !enabledModules.includes("library")} accent="purple" controlSize="sm" className="h-10 text-xs"><option value="">Kitap seçmeden devam et</option>{libraryBooks.map((book) => <option key={book.id} value={book.id}>{book.title} · son sayfa {book.currentPage}/{book.totalPages}</option>)}</Select>
                {!enabledModules.includes("library") ? <p className="text-[10px] text-zinc-600">Kitap seçmek için Ayarlar’dan Kitap Rafı modülünü etkinleştirin.</p> : libraryQuery.isLoading ? <p className="text-[10px] text-zinc-500">Kitap listeniz yükleniyor…</p> : libraryQuery.isError ? <p role="status" className="text-[10px] text-amber-300">Kitap listeniz yüklenemedi. Tekrar deneyebilir veya Kitap Rafı’na gidebilirsiniz.</p> : libraryBooks.length === 0 ? <p className="text-[10px] text-zinc-600">Kitap Rafı’nda henüz kitap yok.</p> : null}

                {selectedBook && <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3">
                  <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 shrink-0 text-violet-300" /><div className="min-w-0"><p className="truncate text-xs font-medium text-zinc-200">{selectedBook.title}</p><p className="mt-0.5 text-[10px] text-zinc-500">Son kalınan sayfa <span className="font-semibold tabular-nums text-violet-200">{selectedBook.currentPage}</span> / {selectedBook.totalPages}</p></div></div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" aria-pressed={readingStatus === "planned"} onClick={() => setReadingStatus("planned")} className={`rounded-lg border px-2.5 py-2 text-[10px] font-medium ${readingStatus === "planned" ? "border-violet-400/40 bg-violet-500/15 text-violet-100" : "border-zinc-800 text-zinc-500 hover:text-zinc-300"}`}>Okuma planla</button>
                    <button type="button" aria-pressed={readingStatus === "completed"} disabled={selectedBook.currentPage >= selectedBook.totalPages} onClick={() => setReadingStatus("completed")} className={`rounded-lg border px-2.5 py-2 text-[10px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${readingStatus === "completed" ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100" : "border-zinc-800 text-zinc-500 hover:text-zinc-300"}`}>Okumayı tamamladım</button>
                  </div>
                  {selectedBook.currentPage >= selectedBook.totalPages && <p className="mt-2 text-[10px] text-amber-200">Kitap son sayfasında. Yeni bir okuma turu başlatmak için <NavLink to="/library" onClick={() => setIsAdding(false)} className="underline underline-offset-2">Kitap Rafı’nı açın</NavLink>.</p>}
                  {readingStatus === "planned" ? <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">Plan kaydı oluşturulur; kitap sayfası ve okuma geçmişi değişmez.</p> : <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-3">
                    <label className="space-y-1 text-[10px] text-zinc-500">Bu seansta okunan sayfa<Input type="number" required min={1} max={Math.max(1, selectedBook.totalPages - selectedBook.currentPage)} value={pagesRead || ""} onChange={(event) => setPagesRead(Math.max(0, Math.min(selectedBook.totalPages - selectedBook.currentPage, Number(event.target.value) || 0)))} accent="emerald" controlSize="sm" className="h-10 text-sm tabular-nums" /></label>
                    <p className="pb-2 text-right text-[10px] text-zinc-500">Yeni sayfa<br /><span className="font-semibold tabular-nums text-emerald-300">{Math.min(selectedBook.totalPages, selectedBook.currentPage + pagesRead)}</span> / {selectedBook.totalPages}</p>
                    <p className="col-span-2 text-[10px] leading-relaxed text-emerald-200/80">Kaydettiğinizde okuma seansı ve sayfa ilerlemesi Kitap Rafı’na işlenecek.</p>
                  </div>}
                </div>}
              </div>}
              <label className="space-y-1 text-[10px] text-zinc-500">Başlangıç<TimeInput required value={start} onChange={(event) => setStart(event.target.value)} accent="teal" controlSize="sm" className="h-10 text-xs" /></label>
              <label className="space-y-1 text-[10px] text-zinc-500">Bitiş<TimeInput required value={end} onChange={(event) => setEnd(event.target.value)} accent="teal" controlSize="sm" className="h-10 text-xs" /></label>
              <label className="space-y-1 text-[10px] text-zinc-500 sm:col-span-2">Not <span className="text-zinc-600">(isteğe bağlı)</span><TextArea maxLength={180} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder={type === "reading" ? "Okuma notu veya hatırlatıcı" : "Bu etkinlikle ilgili kısa not"} className="min-h-0 py-2 text-xs" /></label>
            </div>
            <footer className="flex flex-col-reverse gap-2 border-t border-zinc-800 pt-3 sm:flex-row sm:justify-end">
              <button type="button" disabled={isSavingActivity} onClick={() => setIsAdding(false)} className="h-10 rounded-lg border border-zinc-800 px-4 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50">İptal</button>
              <button type="submit" disabled={isSavingActivity || (type === "reading" && selectedBook != null && readingStatus === "completed" && pagesRead < 1)} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 text-xs font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-wait disabled:opacity-50"><Check className="h-3.5 w-3.5" />{isSavingActivity ? "Kaydediliyor…" : type === "reading" && selectedBook && readingStatus === "completed" ? "Okuma seansını kaydet" : "Gün planına ekle"}</button>
            </footer>
          </form>
        </div>
      </div>}
    </section>
  );
}
