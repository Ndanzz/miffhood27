"use client";

export interface ReadingEntry {
  id: string;
  module: "tajwid" | "makhorijul-huruf" | "sifatul-huruf" | "utilitas" | "lainnya";
  title: string;
  subtitle?: string;
  href: string;
  anchorId?: string;
  visitedAt: number;
}

interface TrackerState {
  lastReading: ReadingEntry | null;
  history: ReadingEntry[];
  bookmarks: ReadingEntry[];
}

const STORAGE_KEY = "miffhood27_reading_tracker_v1";
const MAX_HISTORY = 25;

const DEFAULT_STATE: TrackerState = {
  lastReading: null,
  history: [],
  bookmarks: [],
};

export function loadTrackerState(): TrackerState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    return {
      lastReading: parsed.lastReading ?? null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveTrackerState(state: TrackerState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("miffhood27:tracker-updated"));
  } catch {
    // Abaikan jika penyimpanan penuh atau dibatasi browser
  }
}

export function recordReadingProgress(
  entry: Omit<ReadingEntry, "visitedAt">
): TrackerState {
  const current = loadTrackerState();
  const stamped: ReadingEntry = {
    ...entry,
    visitedAt: Date.now(),
  };

  const filteredHistory = current.history.filter(
    (item) => !(item.id === stamped.id && item.href === stamped.href)
  );
  const nextHistory = [stamped, ...filteredHistory].slice(0, MAX_HISTORY);

  const nextState: TrackerState = {
    ...current,
    lastReading: stamped,
    history: nextHistory,
  };

  saveTrackerState(nextState);
  return nextState;
}

export function toggleBookmarkEntry(
  entry: Omit<ReadingEntry, "visitedAt">
): TrackerState {
  const current = loadTrackerState();
  const exists = current.bookmarks.some(
    (item) => item.id === entry.id && item.href === entry.href
  );

  const nextBookmarks = exists
    ? current.bookmarks.filter(
        (item) => !(item.id === entry.id && item.href === entry.href)
      )
    : [{ ...entry, visitedAt: Date.now() }, ...current.bookmarks];

  const nextState: TrackerState = {
    ...current,
    bookmarks: nextBookmarks,
  };

  saveTrackerState(nextState);
  return nextState;
}

export function clearReadingHistory(): TrackerState {
  const current = loadTrackerState();
  const nextState: TrackerState = {
    ...current,
    lastReading: null,
    history: [],
  };
  saveTrackerState(nextState);
  return nextState;
}

export function formatReadingTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}