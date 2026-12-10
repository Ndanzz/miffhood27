"use client";
import React from "react";
import Link from "next/link";
interface FeatureCard { href: string; title: string; subtitle: string; icon: "quran" | "tahsin" | "doa" | "qiblat"; }
const FITUR_ISLAMI: FeatureCard[] = [
  { href: "/islamic/quran", title: "Al-Qur\x27an Digital", subtitle: "Baca 114 surah lengkap dengan audio & terjemahan", icon: "quran" },
  { href: "/tajwid", title: "Tahsin Al-Qur\x27an", subtitle: "Panduan makhorijul huruf & hukum bacaan tajwid", icon: "tahsin" },
  { href: "/tahlil-doa", title: "Tahlil dan Doa-Doa", subtitle: "Susunan tahlil, dzikir, dan doa-doa pilihan lengkap", icon: "doa" },
  { href: "/utilitas", title: "Arah Kiblat & Sholat", subtitle: "Kompas penunjuk Ka\x27bah & jadwal sholat otomatis", icon: "qiblat" }
];
function FeatureIcon({ type }: { type: FeatureCard["icon"] }) {
  if (type === "quran") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 6s3-2 10-2 10 2 10 2v12s-3-2-10-2-10 2-10 2V6z" />
          <path d="M12 4v12" />
        </svg>
      </div>
    );
  }
  if (type === "tahsin") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <path d="M12 19v3" />
        </svg>
      </div>
    );
  }
  if (type === "doa") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2l1.8 4.2L18 8l-4.2 1.8L12 14l-1.8-4.2L6 8l4.2-1.8L12 2Z" />
          <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    </div>
  );
}
export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-5 text-white">
      <section className="overflow-hidden rounded-2xl border border-emerald-700/40 bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#047857] p-5 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-emerald-100">
              <span>miffhood27</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Assalamu\x27alaikum</h1>
          </div>
          <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-slate-950/35 p-1.5 text-center">
            <img src="/icon-512x512.png" alt="Logo miffhood27" className="h-full w-full object-contain" />
          </div>
        </div>
        <Link href="/utilitas" className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#071526]/90 px-4 py-3.5 transition hover:border-emerald-300/40 hover:bg-[#071526]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-white">Cek Jadwal Sholat &amp; Arah Kiblat</p>
              <p className="text-xs text-slate-300">Akurat sesuai koordinat lokasi GPS Anda sekarang</p>
            </div>
          </div>
          <span className="text-base font-bold text-slate-300">&gt;</span>
        </Link>
      </section>
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-white">Fitur Islami</h2>
          <p className="text-xs text-slate-400">Akses Al-Qur\x27an, tahsin, tahlil dan doa-doa, serta penunjuk arah Kiblat.</p>
        </div>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {FITUR_ISLAMI.map((item) => (
            <Link key={item.href + item.title} href={item.href} className="flex items-center gap-3.5 rounded-2xl border border-slate-800/90 bg-[#0b1322] p-4 transition hover:border-emerald-500/50 hover:bg-[#0f1a2e]">
              <FeatureIcon type={item.icon} />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                <p className="mt-0.5 text-xs text-slate-400">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
