"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearReadingHistory,
  formatReadingTime,
  loadTrackerState,
  ReadingEntry,
} from "@/lib/readingTracker";

const MODULE_LABELS: Record<ReadingEntry["module"], string> = {
  tajwid: "Kitab Tajwid",
  "makhorijul-huruf": "Makhorijul Huruf",
  "sifatul-huruf": "Sifatul Huruf",
  utilitas: "Utilitas Harian",
  lainnya: "Materi",
};

function buildTargetHref(entry: ReadingEntry): string {
  if (!entry.anchorId) return entry.href;
  const cleanHash = entry.anchorId.replace(/^#/, "");
  return `${entry.href}#${cleanHash}`;
}

export default function ReadingTrackerPanel() {
  const [activeTab, setActiveTab] = useState<"history" | "bookmarks">("history");
  const [lastReading, setLastReading] = useState<ReadingEntry | null>(null);
  const [history, setHistory] = useState<ReadingEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<ReadingEntry[]>([]);

  useEffect(() => {
    const syncState = () => {
      const state = loadTrackerState();
      setLastReading(state.lastReading);
      setHistory(state.history);
      setBookmarks(state.bookmarks);
    };

    syncState();
    window.addEventListener("miffhood27:tracker-updated", syncState);
    window.addEventListener("storage", syncState);

    return () => {
      window.removeEventListener("miffhood27:tracker-updated", syncState);
      window.removeEventListener("storage", syncState);
    };
  }, []);

  const listToShow = activeTab === "history" ? history : bookmarks;

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 text-slate-100">
      {/* Kartu Penanda Bacaan Terakhir */}
      <div className="rounded-xl border border-emerald-700/50 bg-emerald-950/50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Penanda Bacaan Terakhir
          </span>
          {lastReading && (
            <span className="text-[11px] text-emerald-200/80">
              {formatReadingTime(lastReading.visitedAt)}
            </span>
          )}
        </div>

        {lastReading ? (
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-emerald-300/90">
                {MODULE_LABELS[lastReading.module]}
              </p>
              <h3 className="truncate text-sm font-bold text-white">
                {lastReading.title}
              </h3>
              {lastReading.subtitle && (
                <p className="truncate text-xs text-slate-300">
                  {lastReading.subtitle}
                </p>
              )}
            </div>

            <Link
              href={buildTargetHref(lastReading)}
              className="shrink-0 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              Lanjutkan
            </Link>
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-300">
            Belum ada bacaan yang ditandai. Buka salah satu bab Tajwid, Makharijul Huruf, atau Sifatul Huruf untuk menyimpan penanda otomatis.
          </p>
        )}
      </div>

      {/* Tab Riwayat Belajar & Tersimpan */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "history"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Riwayat ({history.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("bookmarks")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "bookmarks"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Tersimpan ({bookmarks.length})
            </button>
          </div>

          {activeTab === "history" && history.length > 0 && (
            <button
              type="button"
              onClick={() => clearReadingHistory()}
              className="text-xs font-medium text-rose-300 hover:text-rose-200"
            >
              Hapus Riwayat
            </button>
          )}
        </div>

        <div className="mt-3 space-y-2">
          {listToShow.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
              {activeTab === "history"
                ? "Riwayat belajar offline masih kosong."
                : "Belum ada materi yang disimpan ke daftar bacaan."}
            </p>
          ) : (
            listToShow.map((entry) => (
              <Link
                key={`${entry.module}-${entry.id}-${entry.visitedAt}`}
                href={buildTargetHref(entry)}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 transition hover:border-emerald-700/60"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {MODULE_LABELS[entry.module]}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatReadingTime(entry.visitedAt)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-slate-100">
                    {entry.title}
                  </p>
                  {entry.subtitle && (
                    <p className="truncate text-[11px] text-slate-400">
                      {entry.subtitle}
                    </p>
                  )}
                </div>
                <span className="text-xs font-semibold text-emerald-400">
                  Buka →
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}