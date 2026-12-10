"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadTrackerState, recordReadingProgress, toggleBookmarkEntry } from "@/lib/readingTracker";
interface MakhrojRow { id: string | number; nomor?: number; nama?: string; title?: string; bagian?: string; category?: string; huruf?: string; letters?: string; keterangan?: string; description?: string; [key: string]: unknown; }
const TABLE_CANDIDATES = ["miffhood27_makhorijul_huruf", "mh27_makhorijul_huruf", "makhorijul_huruf", "tahsin_makhorijul_huruf", "makharij", "makharijul_huruf"];
const CACHE_KEY = "miffhood27_supabase_makhorijul_huruf_v2";
const FALLBACK_MAKHROJ: MakhrojRow[] = [
  { id: 1, nomor: 1, nama: "Al-Jauf (Rongga Mulut & Tenggorokan)", bagian: "Muqoddar", huruf: "ا ، و ، ي (Mad)", keterangan: "Tempat kaluarna huruf mad anu tilu dina kaayaan manjang (fathah + alif, dhammah + wau sukun, kasrah + ya sukun)." },
  { id: 2, nomor: 2, nama: "Aqshal Halqi (Pangkal Tenggorokan)", bagian: "Al-Halq", huruf: "ء ، هـ", keterangan: "Kaluar ti pangkal tikoro pangjerona anu parek kana dada." },
  { id: 3, nomor: 3, nama: "Wasthul Halqi (Tengah Tenggorokan)", bagian: "Al-Halq", huruf: "ع ، ح", keterangan: "Kaluar ti tengah-tengah tikoro." },
  { id: 4, nomor: 4, nama: "Adnal Halqi (Ujung Tenggorokan)", bagian: "Al-Halq", huruf: "غ ، خ", keterangan: "Kaluar ti tungtung tikoro anu parek kana pangkal letah." },
  { id: 5, nomor: 5, nama: "Aqshal Lisan (Pangkal Letah - Qaf)", bagian: "Al-Lisan", huruf: "ق", keterangan: "Kaluar ti pangkal letah panglebetna paadu jeung lalangit luhur anu lemes." },
  { id: 6, nomor: 6, nama: "Aqshal Lisan (Pangkal Letah - Kaf)", bagian: "Al-Lisan", huruf: "ك", keterangan: "Kaluar ti pangkal letah rada ka hareup saeutik ti makhraj Qaf, paadu jeung lalangit luhur." },
  { id: 7, nomor: 7, nama: "Wasthul Lisan (Tengah Letah)", bagian: "Al-Lisan", huruf: "ج ، ش ، ي", keterangan: "Kaluar ti tengah-tengah letah paadu jeung tengah lalangit luhur." },
  { id: 8, nomor: 8, nama: "Hafatul Lisan (Sisi/Pinggir Letah)", bagian: "Al-Lisan", huruf: "ض", keterangan: "Kaluar ti sisi letah (kenca atawa katuhu) paadu jeung huntu geraham luhur." },
  { id: 9, nomor: 9, nama: "Adnal Hafah (Ujung Sisi Letah)", bagian: "Al-Lisan", huruf: "ل", keterangan: "Kaluar ti tungtung sisi letah paadu jeung gusi luhur sahandapeun makhraj Nun." },
  { id: 10, nomor: 10, nama: "Tharful Lisan (Ujung Letah - Nun)", bagian: "Al-Lisan", huruf: "ن", keterangan: "Kaluar ti tungtung letah paadu jeung gusi luhur rada ka lebet saeutik ti Lam." },
  { id: 11, nomor: 11, nama: "Tharful Lisan (Ujung Letah - Ra)", bagian: "Al-Lisan", huruf: "ر", keterangan: "Kaluar ti tungtung letah rada melengkung ka tukang paadu jeung gusi luhur." },
  { id: 12, nomor: 12, nama: "Tharful Lisan (Pangkal Huntu Seri Luhur)", bagian: "Al-Lisan", huruf: "ط ، د ، ت", keterangan: "Kaluar ti tungtung letah paadu jeung pangkal huntu seri luhur." },
  { id: 13, nomor: 13, nama: "Tharful Lisan (Huntu Seri Handap)", bagian: "Al-Lisan", huruf: "ص ، ز ، س", keterangan: "Kaluar ti tungtung letah ngarah ka huntu seri handap sarta aya sora desis (shafir)." },
  { id: 14, nomor: 14, nama: "Tharful Lisan (Ujung Huntu Seri Luhur)", bagian: "Al-Lisan", huruf: "ظ ، ذ ، ث", keterangan: "Kaluar ti tungtung letah anu dikaluarkeun saeutik paadu jeung tungtung huntu seri luhur." },
  { id: 15, nomor: 15, nama: "Asy-Syafatain (Dua Biwir - Fa)", bagian: "Asy-Syafatain", huruf: "ف", keterangan: "Kaluar ti bagian jero biwir handap paadu jeung tungtung huntu seri luhur." },
  { id: 16, nomor: 16, nama: "Asy-Syafatain (Dua Biwir - Wau, Ba, Mim)", bagian: "Asy-Syafatain", huruf: "و ، ب ، م", keterangan: "Wau kaluar ku cara ngabunderkeun dua biwir; Ba jeung Mim kaluar ku cara merapetkeun dua biwir." },
  { id: 17, nomor: 17, nama: "Al-Khaisyum (Pangkal Hidung)", bagian: "Muqoddar", huruf: "غنة (نّ ، مّ)", keterangan: "Sora dengung (ghunnah) anu kaluar tina rongga pangkal irung." }
];
function readCache(): MakhrojRow[] { if (typeof window === "undefined") return []; try { const r = window.localStorage.getItem(CACHE_KEY); if (!r) return []; const d = JSON.parse(r) as { data?: MakhrojRow[] }; return Array.isArray(d.data) && d.data.length > 0 ? d.data : []; } catch { return []; } }
function writeCache(rows: MakhrojRow[]): void { if (typeof window === "undefined") return; try { window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: rows })); } catch {} }
export default function MakhorijulHurufPage() {
  const [items, setItems] = useState<MakhrojRow[]>(() => { const c = readCache(); return c.length > 0 ? c : FALLBACK_MAKHROJ; });
  const [sourceLabel, setSourceLabel] = useState<string>("Siap Offline");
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
      if (cached.length > 0 && active) { setItems(cached); setSourceLabel("Cache Offline"); }
      if (typeof navigator !== "undefined" && !navigator.onLine) { if (active) setSourceLabel("Mode Offline"); return; }
      for (const tbl of TABLE_CANDIDATES) {
        const { data, error } = await supabase.from(tbl).select("*");
        if (!error && Array.isArray(data) && data.length > 0) {
          const sorted = [...(data as MakhrojRow[])].sort((a, b) => Number(a.nomor ?? 9999) - Number(b.nomor ?? 9999));
          if (active) { setItems(sorted); writeCache(sorted); setSourceLabel(`Supabase (${tbl})`); }
          return;
        }
      }
      if (active) { writeCache(FALLBACK_MAKHROJ); setSourceLabel("Data Lokal Offline"); }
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
        <span>{`Menampilkan ${items.length} data Makhorijul Huruf`}</span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">{sourceLabel}</span>
      </div>
      {items.map((item, idx) => {
        const m = meta(item, idx); const sel = activeId === m.entryId; const bm = bookmarkedIds.includes(m.entryId);
        return (<article key={String(item.id ?? m.entryId)} id={m.entryId} onClick={() => onSelect(item, idx)} className={`scroll-mt-24 cursor-pointer rounded-2xl border p-4 transition ${sel ? "border-emerald-400 bg-emerald-950/50" : "border-slate-800 bg-slate-900/80 hover:border-slate-700"}`}><div className="flex items-start justify-between gap-3"><div><span className="text-xs font-bold text-emerald-400">No. {m.num} • {m.bagian}</span><h2 className="mt-0.5 text-sm font-bold text-slate-100">{m.nama}</h2></div><button type="button" onClick={(e) => onBookmark(e, item, idx)} className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${bm ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{bm ? "Tersimpan" : "Simpan"}</button></div>{m.huruf && <p dir="rtl" className="mt-2 font-serif text-base font-bold text-emerald-200">{m.huruf}</p>}{m.keterangan && <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.keterangan}</p>}</article>);
      })}
    </div>
  );
}
