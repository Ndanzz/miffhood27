"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { loadTrackerState } from "@/lib/readingTracker";
interface SavedItem { id: string; title: string; subtitle?: string; href: string; anchorId?: string; }
const TASBIH_KEY = "miffhood27_utilitas_tasbih_v1";
function normalizeEntry(raw: unknown, fallbackId: string): SavedItem | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" && obj.title.trim() ? obj.title : "";
  const href = typeof obj.href === "string" && obj.href.trim() ? obj.href : "/islamic/tahsin/makhorijul-huruf";
  if (!title) return null;
  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : fallbackId,
    title,
    subtitle: typeof obj.subtitle === "string" ? obj.subtitle : undefined,
    href,
    anchorId: typeof obj.anchorId === "string" ? obj.anchorId : undefined,
  };
}
export default function UtilitasHarianPage() {
  const [count, setCount] = useState<number>(0);
  const [target, setTarget] = useState<number>(33);
  const [bookmarks, setBookmarks] = useState<SavedItem[]>([]);
  const [lastRead, setLastRead] = useState<SavedItem | null>(null);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(TASBIH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { count?: number; target?: number };
        if (typeof parsed.count === "number") setCount(parsed.count);
        if (typeof parsed.target === "number") setTarget(parsed.target);
      }
    } catch {}
    const syncTracker = () => {
      try {
        const state = loadTrackerState() as unknown as Record<string, unknown>;
        const rawLast = state.lastRead ?? state.last_read ?? state.current ?? (Array.isArray(state.history) ? state.history[0] : null);
        setLastRead(normalizeEntry(rawLast, "last-read"));
        const rawBookmarks = Array.isArray(state.bookmarks) ? state.bookmarks : [];
        const mapped: SavedItem[] = [];
        rawBookmarks.forEach((item, i) => {
          const norm = normalizeEntry(item, `bookmark-${i}`);
          if (norm) mapped.push(norm);
        });
        setBookmarks(mapped);
      } catch {}
    };
    syncTracker();
    window.addEventListener("miffhood27:tracker-updated", syncTracker);
    return () => window.removeEventListener("miffhood27:tracker-updated", syncTracker);
  }, []);
  function saveTasbih(nextCount: number, nextTarget: number) {
    setCount(nextCount);
    setTarget(nextTarget);
    try { window.localStorage.setItem(TASBIH_KEY, JSON.stringify({ count: nextCount, target: nextTarget })); } catch {}
  }
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-5 text-white">
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
        <div className="flex items-center justify-between gap-2">
          <div><span className="text-xs font-bold text-emerald-400">UTILITAS HARIAN • OFFLINE</span><h1 className="mt-0.5 text-base font-bold text-slate-100">Tasbih & Hitungan Dzikir</h1></div>
          <div className="flex gap-1.5">{[33, 99, 100].map((t) => (<button key={t} type="button" onClick={() => saveTasbih(count, t)} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${target === t ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300"}`}>{t}x</button>))}</div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div><p className="text-xs text-slate-400">Hitungan Saat Ini</p><p className="mt-1 text-3xl font-bold text-emerald-300">{count} <span className="text-sm font-normal text-slate-400">/ {target}</span></p></div>
          <div className="flex gap-2">
            <button type="button" onClick={() => saveTasbih(0, target)} className="rounded-xl bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700">Reset</button>
            <button type="button" onClick={() => saveTasbih(count + 1, target)} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500">+ Tambah</button>
          </div>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
        <h2 className="text-sm font-bold text-slate-100">Penanda Bacaan Terakhir & Tersimpan</h2>
        {lastRead ? (
          <Link href={lastRead.anchorId ? `${lastRead.href}#${lastRead.anchorId}` : lastRead.href} className="block rounded-xl border border-emerald-700/40 bg-emerald-950/30 p-3 hover:border-emerald-500">
            <p className="text-[11px] font-bold text-emerald-400">LANJUTKAN BACAAN TERAKHIR</p>
            <p className="mt-0.5 text-sm font-semibold text-white">{lastRead.title}</p>
            {lastRead.subtitle && <p className="mt-0.5 text-xs text-slate-300">{lastRead.subtitle}</p>}
          </Link>
        ) : (<p className="text-xs text-slate-400">Belum ada riwayat bacaan tercatat.</p>)}
        {bookmarks.length > 0 && (
          <div className="space-y-2 pt-1"><p className="text-xs font-semibold text-slate-300">Materi Tersimpan ({bookmarks.length})</p>
            {bookmarks.map((b) => (<Link key={b.id} href={b.anchorId ? `${b.href}#${b.anchorId}` : b.href} className="block rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 hover:border-slate-700"><span className="font-semibold text-emerald-300">{b.title}</span>{b.subtitle ? ` — ${b.subtitle}` : ""}</Link>))}
          </div>
        )}
      </section>
    </div>
  );
}
