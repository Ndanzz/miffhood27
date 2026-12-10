"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { loadTrackerState, recordReadingProgress, toggleBookmarkEntry } from "@/lib/readingTracker";
interface TahlilDoaItem { id: string; category: string; title: string; summary: string; content: string; }
const DAFTAR_TAHLIL_DOA: TahlilDoaItem[] = [
  { id: "tahlil-umum", category: "Tahlilan", title: "Tahlilan Umum", summary: "Susunan dzikir, tahlil, shalawat, dan doa tahlil umum.", content: "Diawali dengan tawassul kepada Nabi Muhammad SAW, para sahabat, guru-guru, serta keluarga yang didoakan, dilanjutkan bacaan istighfar, tahlil, tahmid, shalawat, dan doa tahlil." },
  { id: "tahlil-pangaosan", category: "Tahlilan", title: "Tahlilan Pangaosan", summary: "Susunan bacaan dan doa untuk majelis pengajian rutin.", content: "Disusun untuk membuka dan menutup majelis pengajian dengan bacaan pujian, tahlil ringkas, dan doa keberkahan ilmu." },
  { id: "tahlil-nishfu-syaban", category: "Tahlilan", title: "Tahlilan Nishfu Sya\x27ban", summary: "Panduan bacaan dan doa malam pertengahan bulan Sya\x27ban.", content: "Memuat rangkaian amalan malam Nishfu Sya\x27ban beserta doa permohonan panjang umur dalam ketaatan, rezeki halal, dan keteguhan iman." },
  { id: "tahlil-rebo-wekasan", category: "Tahlilan", title: "Tahlilan Rebo Wekasan", summary: "Susunan bacaan dan doa pada Rabu terakhir bulan Safar.", content: "Memuat bacaan dzikir dan doa tolak bala yang lazim dibaca pada momentum Rebo Wekasan." },
  { id: "istighotsah", category: "Doa & Dzikir", title: "Tata Cara Istighotsah", summary: "Susunan istighfar, dzikir, shalawat, dan doa memohon pertolongan.", content: "Rangkaian dzikir dan doa bersama untuk memohon pertolongan, keselamatan, dan kemudahan dari Allah SWT." },
  { id: "hapalan-wajib", category: "Doa & Dzikir", title: "Hapalan Wajib", summary: "Daftar materi hapalan dan doa-doa harian pilihan.", content: "Kumpulan doa harian dan bacaan dasar yang mudah diakses dan dihafalkan secara offline." },
  { id: "tasyakuran-walimah", category: "Tasyakuran & Doa", title: "Doa Tasyakuran & Walimah", summary: "Susunan doa syukuran untuk berbagai momentum keluarga.", content: "Panduan doa syukur atas nikmat, kepulangan ibadah, khitanan, pernikahan, menempati rumah, maupun tepang tahun." }
];
export default function TahlilDoaPage() {
  const [selected, setSelected] = useState<TahlilDoaItem>(DAFTAR_TAHLIL_DOA[0]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  useEffect(() => {
    const syncSaved = () => {
      try {
        const st = loadTrackerState() as unknown as { bookmarks?: Array<{ id?: string }> };
        setSavedIds(Array.isArray(st.bookmarks) ? st.bookmarks.map((b) => String(b.id ?? "")) : []);
      } catch {}
    };
    syncSaved();
    window.addEventListener("miffhood27:tracker-updated", syncSaved);
    return () => window.removeEventListener("miffhood27:tracker-updated", syncSaved);
  }, []);
  function handleSelect(item: TahlilDoaItem) {
    setSelected(item);
    recordReadingProgress({ id: item.id, module: "lainnya", title: item.title, subtitle: item.category, href: "/tahlil-doa", anchorId: item.id });
  }
  function handleBookmark(e: React.MouseEvent, item: TahlilDoaItem) {
    e.stopPropagation();
    toggleBookmarkEntry({ id: item.id, module: "lainnya", title: item.title, subtitle: item.category, href: "/tahlil-doa", anchorId: item.id });
  }
  const isSaved = savedIds.includes(selected.id);
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">Tahlil dan Doa-Doa</p>
          <h1 className="text-xl font-bold text-white">Susunan Tahlil &amp; Doa Pilihan</h1>
        </div>
        <Link href="/" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50">← Beranda</Link>
      </div>
      <section className="space-y-2.5 rounded-2xl border border-emerald-700/40 bg-emerald-950/25 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-emerald-400 uppercase">{selected.category}</span>
            <h2 className="text-base font-bold text-white">{selected.title}</h2>
          </div>
          <button type="button" onClick={(e) => handleBookmark(e, selected)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${isSaved ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"}`}>{isSaved ? "Tersimpan" : "Simpan"}</button>
        </div>
        <p className="text-xs text-slate-300">{selected.summary}</p>
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs leading-relaxed text-slate-100">{selected.content}</div>
      </section>
      <section className="space-y-2">
        <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Daftar Menu Tahlil &amp; Doa</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DAFTAR_TAHLIL_DOA.map((item) => {
            const active = selected.id === item.id;
            const bookmarked = savedIds.includes(item.id);
            return (
              <div key={item.id} id={item.id} onClick={() => handleSelect(item)} className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3.5 transition ${active ? "border-emerald-500 bg-slate-900" : "border-slate-800 bg-slate-900/75 hover:border-slate-700"}`}>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-emerald-400">{item.category}</p>
                  <p className="truncate text-sm font-bold text-slate-100">{item.title}</p>
                </div>
                <button type="button" onClick={(e) => handleBookmark(e, item)} className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold ${bookmarked ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300"}`}>{bookmarked ? "Tersimpan" : "Simpan"}</button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
