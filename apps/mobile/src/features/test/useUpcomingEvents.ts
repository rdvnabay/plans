import { useCallback, useMemo, useState } from "react";
import type { AgendaAreaKey, UpcomingEventCategory, UpcomingEventItem } from "./types";

export function getEventArea(event: UpcomingEventItem): AgendaAreaKey {
  if (event.type === "exam" || event.type === "homework" || event.module === "courses" || event.module === "exams") {
    return "academy";
  }
  if (event.type === "bill" || event.module === "budget") {
    return "budget";
  }
  if (event.type === "calendar" || event.module === "calendar") {
    return "calendar";
  }
  return "general";
}

export function useUpcomingEvents() {
  const [selectedCategory, setSelectedCategory] = useState<UpcomingEventCategory>("all");

  const toggleComplete = useCallback((_id: string) => {}, []);

  const allEvents = useMemo<UpcomingEventItem[]>(() => [], []);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return allEvents;
    return allEvents.filter(ev => ev.type === selectedCategory);
  }, [allEvents, selectedCategory]);

  const nextUpEvent = useMemo(() => {
    return allEvents.find(ev => !ev.isCompleted) || allEvents[0];
  }, [allEvents]);

  const counts = useMemo(() => {
    return {
      all: allEvents.length,
      bill: allEvents.filter(e => e.type === "bill").length,
      homework: allEvents.filter(e => e.type === "homework").length,
      exam: allEvents.filter(e => e.type === "exam").length,
      calendar: allEvents.filter(e => e.type === "calendar").length,
      pending: allEvents.filter(e => !e.isCompleted).length,
      completed: allEvents.filter(e => e.isCompleted).length,
    };
  }, [allEvents]);

  return {
    events: filteredEvents,
    allEvents,
    nextUpEvent,
    counts,
    selectedCategory,
    setSelectedCategory,
    toggleComplete,
  };
}
