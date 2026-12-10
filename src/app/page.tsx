"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { loadTrackerState } from "@/lib/readingTracker";
interface SavedEntry { id: string; title: string; subtitle?: string; href: string; anchorId?: string; }
interface MenuItem { href: string; title: string; subtitle: string; tag: string; }
const ALL_MENUS: MenuItem[] = [
  { href: "/islamic/quran", title: "Al-Qur\x27an", subtitle: "Bacaan & penelusuran surah Al-Qur\x27an.", tag: "Al-Qur\x27an" },
  { href: "/tajwid", title: "Kitab Tajwid", subtitle: "Hukum bacaan Al-Qur\x27an, qoidah, dan contoh latihan.", tag: "49 Bab" },
  { href: "/makhraj", title: "Makhorijul Huruf", subtitle: "17 titik keluar huruf hijaiyah, qoidah Arab & Sunda, serta contoh.", tag: "17 Makhraj" },
  { href: "/sifatul-huruf", title: "Sifatul Huruf", subtitle: "Sifat-sifat huruf hijaiyah untuk ketepatan pelafalan.", tag: "Sifat Huruf" },
  { href: "/islamic/tahsin", title: "Pusat Tahsin", subtitle: "Akses keseluruhan modul tahsin dan pembelajaran Islam.", tag: "Tahsin" },
  { href: "/utilitas", title: "Utilitas Harian", subtitle: "Tasbih dzikir offline, penanda bacaan terakhir, & materi tersimpan.", tag: "Offline" }
];
function parseEntry(raw: unknown, fallbackId: string): SavedEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" && obj.title.trim() ? obj.title : "";
  const href = typeof obj.href === "string" && obj.href.trim() ? obj.href : "/islamic/quran";
  if (!title) return null;
  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : fallbackId,
    title,
    subtitle: typeof obj.subtitle === "string" ? obj.subtitle : undefined,
    href,
    anchorId: typeof obj.anchorId === "string" ? obj.anchorId : undefined,
  };
}
export default function HomePage() {
  const [tab, setTab] = useState<"riwayat" | "tersimpan">("riwayat");
  const [lastRead, setLastRead] = useState<SavedEntry | null>(null);
  const [history, setHistory] = useState<SavedEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<SavedEntry[]>([]);
  useEffect(() => {
    const syncState = () => {
      try {
        const rawState = loadTrackerState() as unknown as Record<string, unknown>;
        const rawLast = rawState.lastRead ?? rawState.last_read ?? rawState.current ?? (Array.isArray(rawState.history) ? rawState.history[0] : null);
        setLastRead(parseEntry(rawLast, "last-read"));
        const rawHistory = Array.isArray(rawState.history) ? rawState.history : [];
        const histList: SavedEntry[] = [];
        rawHistory.forEach((item, idx) => {
          const parsed = parseEntry(item, `hist-${idx}`);
          if (parsed) histList.push(parsed);
        });
        setHistory(histList);
        const rawBookmarks = Array.isArray(rawState.bookmarks) ? rawState.bookmarks : [];
        const bmList: SavedEntry[] = [];
        rawBookmarks.forEach((item, idx) => {
          const parsed = parseEntry(item, `bm-${idx}`);
          if (parsed) bmList.push(parsed);
        });
        setBookmarks(bmList);
      } catch {}
    };
    syncState();
    window.addEventListener("miffhood27:tracker-updated", syncState);
    return () => window.removeEventListener("miffhood27:tracker-updated", syncState);
  }, []);
  const activeList = tab === "riwayat" ? history : bookmarks;
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-5 text-white">
      <header className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-white">miffhood27</h1>
        <p className="text-xs text-slate-300">Al-Qur\x27an, Kitab Tajwid, Makhorijul Huruf, Sifatul Huruf &amp; Utilitas Harian Offline</p>
      </header>
      <section aria-label="Daftar Menu" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_MENUS.map((menu) => (
          <Link key={menu.href} href={menu.href} className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/85 p-4 transition hover:border-emerald-500/60 hover:bg-slate-900">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-100 group-hover:text-emerald-300">{menu.title}</h2>
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">{menu.tag}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{menu.subtitle}</p>
            <span className="mt-3 text-[11px] font-semibold text-emerald-400">Buka menu →</span>
          </Link>
        ))}
      </section>
      <section className="space-y-3 rounded-2xl border border-emerald-700/40 bg-emerald-950/25 p-4">
        <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">Penanda Bacaan Terakhir</p>
        {lastRead ? (
          <Link href={lastRead.anchorId ? `${lastRead.href}#${lastRead.anchorId}` : lastRead.href} className="block rounded-xl border border-emerald-600/30 bg-slate-900/80 p-3 transition hover:border-emerald-400">
            <p className="text-sm font-bold text-white">{lastRead.title}</p>
            {lastRead.subtitle && <p className="mt-0.5 text-xs text-slate-300">{lastRead.subtitle}</p>}
          </Link>
        ) : (
          <p className="text-xs leading-relaxed text-emerald-100/90">Belum ada bacaan yang ditandai. Buka Al-Qur\x27an, Kitab Tajwid, Makhorijul Huruf, atau Sifatul Huruf untuk menyimpan penanda otomatis.</p>
        )}
      </section>
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setTab("riwayat")} className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${tab === "riwayat" ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{`Riwayat (${history.length})`}</button>
          <button type="button" onClick={() => setTab("tersimpan")} className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${tab === "tersimpan" ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{`Tersimpan (${bookmarks.length})`}</button>
        </div>
        {activeList.length > 0 ? (
          <div className="space-y-2">
            {activeList.map((entry) => (
              <Link key={entry.id} href={entry.anchorId ? `${entry.href}#${entry.anchorId}` : entry.href} className="block rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-xs text-slate-200 transition hover:border-slate-700">
                <span className="font-bold text-emerald-300">{entry.title}</span>
                {entry.subtitle ? ` — ${entry.subtitle}` : ""}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-3 text-xs text-slate-400">
            {tab === "riwayat" ? "Riwayat belajar offline masih kosong." : "Belum ada materi yang disimpan."}
          </div>
        )}
      </section>
    </div>
  );
}
