"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadTrackerState, recordReadingProgress, toggleBookmarkEntry } from "@/lib/readingTracker";
interface MakhrojRow { id: string | number; nomor?: number; nama?: string; title?: string; bagian?: string; category?: string; huruf?: string; letters?: string; keterangan?: string; description?: string; [key: string]: unknown; }
const TABLE_CANDIDATES = ["makhorijul_huruf", "mh27_makhorijul_huruf", "miffhood27_makhorijul_huruf"];
const CACHE_KEY = "miffhood27_supabase_makhorijul_huruf_v1";
function readCache(): MakhrojRow[] { if (typeof window === "undefined") return []; try { const r = window.localStorage.getItem(CACHE_KEY); if (!r) return []; const d = JSON.parse(r) as { data?: MakhrojRow[] }; return Array.isArray(d.data) ? d.data : []; } catch { return []; } }
function writeCache(rows: MakhrojRow[]): void { if (typeof window === "undefined") return; try { window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: rows })); } catch {} }
export default function MakhorijulHurufPage() {
  const [items, setItems] = useState<MakhrojRow[]>(() => readCache());
  const [loading, setLoading] = useState<boolean>(true);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  useEffect(() => {
    const supabase = createClient();
    const syncBookmarks = () => { const s = loadTrackerState(); setBookmarkedIds(s.bookmarks.map((b) => b.id)); };
    syncBookmarks();
    window.addEventListener("miffhood27:tracker-updated", syncBookmarks);
    let active = true;
    async function loadRows() {
      const cached = readCache();
      if (cached.length > 0 && active) setItems(cached);
      if (typeof navigator !== "undefined" && !navigator.onLine) { if (active) { setOfflineMode(true); setLoading(false); } return; }
      let loaded = false;
      let lastErr = "";
      for (const tbl of TABLE_CANDIDATES) {
        const { data, error } = await supabase.from(tbl).select("*");
        if (!error && Array.isArray(data) && data.length > 0) {
          const sorted = [...(data as MakhrojRow[])].sort((a, b) => Number(a.nomor ?? 9999) - Number(b.nomor ?? 9999));
          if (active) { setItems(sorted); writeCache(sorted); setOfflineMode(false); setStatusMsg(""); }
          loaded = true;
          break;
        }
        if (error) lastErr = `${tbl}: ${error.message}`;
      }
      if (!loaded && active) {
        setOfflineMode(true);
        if (lastErr) setStatusMsg(lastErr);
      }
      if (active) setLoading(false);
    }
    loadRows();
    const hash = window.location.hash.replace(/^#/, "");
    if (hash) { setActiveId(hash); const t = window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 180); return () => { active = false; window.clearTimeout(t); window.removeEventListener("miffhood27:tracker-updated", syncBookmarks); }; }
    return () => { active = false; window.removeEventListener("miffhood27:tracker-updated", syncBookmarks); };
  }, []);
  function meta(item: MakhrojRow, idx: number) {
    const num = item.nomor ?? idx + 1;
    const nama = String(item.nama ?? item.title ?? `Makhraj ${num}`);
    const bagian = String(item.bagian ?? item.category ?? "Makhorijul Huruf");
    const huruf = String(item.huruf ?? item.letters ?? "");
    const keterangan = String(item.keterangan ?? item.description ?? "");
    const entryId = `makhraj-${item.id ?? num}`;
    return { num, nama, bagian, huruf, keterangan, entryId };
  }
  function onSelect(item: MakhrojRow, idx: number) {
    const m = meta(item, idx); setActiveId(m.entryId);
    recordReadingProgress({ id: m.entryId, module: "makhorijul-huruf", title: `No. ${m.num} — ${m.nama}`, subtitle: m.huruf || m.bagian, href: "/islamic/tahsin/makhorijul-huruf", anchorId: m.entryId });
  }
  function onBookmark(e: React.MouseEvent<HTMLButtonElement>, item: MakhrojRow, idx: number) {
    e.stopPropagation(); const m = meta(item, idx);
    toggleBookmarkEntry({ id: m.entryId, module: "makhorijul-huruf", title: `No. ${m.num} — ${m.nama}`, subtitle: m.huruf || m.bagian, href: "/islamic/tahsin/makhorijul-huruf", anchorId: m.entryId });
  }
  return (
    <div className="mx-auto max-w-4xl space-y-3 px-4 py-5 text-white">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
        <span>{loading && items.length === 0 ? "Memuat data Makhorijul Huruf..." : `Menampilkan ${items.length} data Makhorijul Huruf`}</span>
        {offlineMode && <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">Cache Offline</span>}
      </div>
      {statusMsg && <p className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">{statusMsg}</p>}
      {items.map((item, idx) => {
        const m = meta(item, idx); const sel = activeId === m.entryId; const bm = bookmarkedIds.includes(m.entryId);
        return (<article key={String(item.id ?? m.entryId)} id={m.entryId} onClick={() => onSelect(item, idx)} className={`scroll-mt-24 cursor-pointer rounded-2xl border p-4 transition ${sel ? "border-emerald-400 bg-emerald-950/50" : "border-slate-800 bg-slate-900/80 hover:border-slate-700"}`}><div className="flex items-start justify-between gap-3"><div><span className="text-xs font-bold text-emerald-400">No. {m.num} • {m.bagian}</span><h2 className="mt-0.5 text-sm font-bold text-slate-100">{m.nama}</h2></div><button type="button" onClick={(e) => onBookmark(e, item, idx)} className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${bm ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{bm ? "Tersimpan" : "Simpan"}</button></div>{m.huruf && <p dir="rtl" className="mt-2 font-serif text-base font-bold text-emerald-200">{m.huruf}</p>}{m.keterangan && <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.keterangan}</p>}</article>);
      })}
    </div>
  );
}

function miffhoodTrackReading(payload: { id: string; title: string; subtitle?: string; anchorId?: string }) {
  recordReadingProgress({
    id: payload.id,
    module: "makhorijul-huruf",
    title: payload.title,
    subtitle: payload.subtitle,
    href: "/islamic/tahsin/makhorijul-huruf",
    anchorId: payload.anchorId ?? payload.id,
  });
}

function miffhoodToggleBookmark(e: { stopPropagation?: () => void }, payload: { id: string; title: string; subtitle?: string; anchorId?: string }) {
  if (e && typeof e.stopPropagation === "function") e.stopPropagation();
  toggleBookmarkEntry({
    id: payload.id,
    module: "makhorijul-huruf",
    title: payload.title,
    subtitle: payload.subtitle,
    href: "/islamic/tahsin/makhorijul-huruf",
    anchorId: payload.anchorId ?? payload.id,
  });
}