"use client";

import React, { useEffect, useState } from "react";
import {
  loadTrackerState,
  recordReadingProgress,
  toggleBookmarkEntry,
} from "@/lib/readingTracker";

interface MakhrojItem {
  id: string | number;
  nomor: number;
  nama: string;
  bagian: string;
  huruf: string;
  keterangan: string;
}

const MAKHROJ_ITEMS: MakhrojItem[] = [
  {
    id: 1,
    nomor: 1,
    nama: "Al-Jauf (Rongga Mulut & Tenggorokan)",
    bagian: "Muqoddar",
    huruf: "ا ، و ، ي (Mad)",
    keterangan: "Tempat kaluarna huruf mad anu tilu dina kaayaan pareum/panjang.",
  },
  {
    id: 2,
    nomor: 2,
    nama: "Aqshal Halqi (Pangkal Tenggorokan)",
    bagian: "Al-Halq",
    huruf: "ء ، هـ",
    keterangan: "Kaluar ti pangkal tikoro pangjerona.",
  },
  {
    id: 3,
    nomor: 3,
    nama: "Wasthul Halqi (Tengah Tenggorokan)",
    bagian: "Al-Halq",
    huruf: "ع ، ح",
    keterangan: "Kaluar ti tengah-tengah tikoro.",
  },
  {
    id: 17,
    nomor: 17,
    nama: "Al-Khaisyum (Pangkal Hidung)",
    bagian: "Muqoddar",
    huruf: "Ghunnah (نّ ، مّ)",
    keterangan: "Sora dengung anu kaluar tina pangkal irung.",
  },
];

export default function MakhorijulHurufPage() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    const syncBookmarks = () => {
      const state = loadTrackerState();
      setBookmarkedIds(state.bookmarks.map((b) => b.id));
    };

    syncBookmarks();
    window.addEventListener("miffhood27:tracker-updated", syncBookmarks);

    const hash = window.location.hash.replace(/^#/, "");
    if (hash) {
      setActiveId(hash);
      const timer = window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 120);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("miffhood27:tracker-updated", syncBookmarks);
      };
    }

    return () => {
      window.removeEventListener("miffhood27:tracker-updated", syncBookmarks);
    };
  }, []);

  function handleSelectMakhroj(item: MakhrojItem) {
    const entryId = `makhraj-${item.nomor}`;
    setActiveId(entryId);
    recordReadingProgress({
      id: entryId,
      module: "makhorijul-huruf",
      title: `No. ${item.nomor} — ${item.nama}`,
      subtitle: item.huruf,
      href: "/islamic/tahsin/makhorijul-huruf",
      anchorId: entryId,
    });
  }

  function handleToggleBookmark(
    e: React.MouseEvent<HTMLButtonElement>,
    item: MakhrojItem
  ) {
    e.stopPropagation();
    const entryId = `makhraj-${item.nomor}`;
    toggleBookmarkEntry({
      id: entryId,
      module: "makhorijul-huruf",
      title: `No. ${item.nomor} — ${item.nama}`,
      subtitle: item.huruf,
      href: "/islamic/tahsin/makhorijul-huruf",
      anchorId: entryId,
    });
  }

  return (
    <div className="space-y-3 p-4">
      {MAKHROJ_ITEMS.map((item) => {
        const entryId = `makhraj-${item.nomor}`;
        const isSelected = activeId === entryId;
        const isBookmarked = bookmarkedIds.includes(entryId);

        return (
          <article
            key={item.id}
            id={entryId}
            onClick={() => handleSelectMakhroj(item)}
            className={`scroll-mt-24 cursor-pointer rounded-2xl border p-4 text-white transition ${
              isSelected
                ? "border-emerald-400 bg-emerald-950/50"
                : "border-slate-800 bg-slate-900/80 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-emerald-400">
                  No. {item.nomor} • {item.bagian}
                </span>
                <h2 className="mt-0.5 text-sm font-bold text-slate-100">
                  {item.nama}
                </h2>
              </div>

              <button
                type="button"
                onClick={(e) => handleToggleBookmark(e, item)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  isBookmarked
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {isBookmarked ? "Tersimpan" : "Simpan"}
              </button>
            </div>

            <p
              dir="rtl"
              className="mt-2 font-serif text-base font-bold text-emerald-200"
            >
              {item.huruf}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {item.keterangan}
            </p>
          </article>
        );
      })}
    </div>
  );
}