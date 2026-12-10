"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadTrackerState, recordReadingProgress, toggleBookmarkEntry } from "@/lib/readingTracker";
interface MakhrojRow { id: string | number; nomor?: number; nama?: string; title?: string; bagian?: string; category?: string; huruf?: string; letters?: string; keterangan?: string; description?: string; qoidah?: string; qoidah_arab?: string; kaidah?: string; rule?: string; contoh?: string; [key: string]: unknown; }
const TABLE_CANDIDATES = ["miffhood27_makhorijul_huruf", "mh27_makhorijul_huruf", "makhorijul_huruf", "tahsin_makhorijul_huruf", "makharij", "makharijul_huruf"];
const CACHE_KEY = "miffhood27_supabase_makhorijul_huruf_v5";
const FALLBACK_MAKHROJ: MakhrojRow[] = [
  { id: 1, nomor: 1, nama: "Al-Jauf (Rongga Mulut & Tenggorokan)", bagian: "Muqoddar", huruf: "ا ، و ، ي (Mad)", keterangan: "Tempat kaluarna huruf mad anu tilu dina kaayaan pareum/panjang.", qoidah_arab: "فَأَلِفُ الْجَوْفِ وَأُخْتَاهَا ... وَهِيَ لِحُرُوفِ مَدٍّ لِلْهَوَاءِ تَنْتَهِي", qoidah: "Huruf mad (ا sanggeus fathah, و sukun sanggeus dhammah, ي sukun sanggeus kasrah) kaluar tina rongga sungut/tikoro sacara lemes tur manjang (2 harakat dina Mad Thabi\x27i) tanpa diteken.", contoh: "نُوحِيهَا — قَالَ — قِيلَ — يَقُولُ" },
  { id: 2, nomor: 2, nama: "Aqshal Halqi (Pangkal Tenggorokan)", bagian: "Al-Halq", huruf: "ء ، هـ", keterangan: "Kaluar ti pangkal tikoro pangjerona.", qoidah_arab: "ثُمَّ لِأَقْصَى الْحَلْقِ هَمْزٌ هَاءُ", qoidah: "Hamzah (ء) ditegeskeun sorana (syiddah/jahr), sedengkeun Ha (هـ) dialirkeun hawa lemesna (hams/rakhawah) ti pangkal tikoro.", contoh: "أَ أُ إِ بَأْ — هَ هُ هِ بَهْ" },
  { id: 3, nomor: 3, nama: "Wasthul Halqi (Tengah Tenggorokan)", bagian: "Al-Halq", huruf: "ع ، ح", keterangan: "Kaluar ti tengah-tengah tikoro.", qoidah_arab: "ثُمَّ لِوَسْطِهِ فَعَيْنٌ حَاءُ", qoidah: "Ain (ع) miboga tawassuth (pertengahan sora) tanpa kabeuleum ku huruf tebel, sedengkeun Ha (ح) miboga hams tur lemes ti tengah tikoro.", contoh: "عَ عُ عِ بَعْ — حَ حُ حِ بَحْ" },
  { id: 4, nomor: 4, nama: "Adnal Halqi (Ujung Tenggorokan)", bagian: "Al-Halq", huruf: "غ ، خ", keterangan: "Kaluar ti tungtung tikoro anu parek kana pangkal letah.", qoidah_arab: "أَدْنَاهُ غَيْنٌ خَاؤُهَا", qoidah: "Ghayn (غ) jeung Kha (خ) kaluar ti tungtung tikoro sarta miboga sifat isti\x27la (sora kandel/tafkhim).", contoh: "غَ غُ غِ بَغْ — خَ خُ خِ بَخْ" },
  { id: 5, nomor: 5, nama: "Aqshal Lisan (Pangkal Letah - Qaf)", bagian: "Al-Lisan", huruf: "ق", keterangan: "Kaluar ti pangkal letah panglebetna paadu jeung lalangit luhur.", qoidah_arab: "وَالْقَافُ مِنْ أَقْصَى اللِّسَانِ فَوْقُ", qoidah: "Qaf (ق) dibaca kandel (isti\x27la) sarta miboga qalqalah nalika sukun.", contoh: "قَ قُ قِ بَقْ" },
  { id: 6, nomor: 6, nama: "Aqshal Lisan (Pangkal Letah - Kaf)", bagian: "Al-Lisan", huruf: "ك", keterangan: "Kaluar ti pangkal letah rada ka hareup saeutik ti makhraj Qaf.", qoidah_arab: "ثُمَّ الْكَافُ أَسْفَلُ", qoidah: "Kaf (ك) dibaca ipis (istifal) sarta miboga hams (aya hembusan hawa) utamana nalika sukun.", contoh: "كَ كُ كِ بَكْ" },
  { id: 7, nomor: 7, nama: "Wasthul Lisan (Tengah Letah)", bagian: "Al-Lisan", huruf: "ج ، ش ، ي", keterangan: "Kaluar ti tengah-tengah letah paadu jeung tengah lalangit luhur.", qoidah_arab: "وَالْوَسْطُ فَجِيمٌ الشِّينُ يَا", qoidah: "Jim (ج) qalqalah lamun sukun; Syin (ش) miboga tafasyi & hams; Ya (ي) ipis tur lemes.", contoh: "جَ جُ جِ بَجْ — شَ شُ شِ بَشْ — يَ يُ يِ بَيْ" },
  { id: 8, nomor: 8, nama: "Hafatul Lisan (Sisi/Pinggir Letah)", bagian: "Al-Lisan", huruf: "ض", keterangan: "Kaluar ti sisi letah paadu jeung huntu geraham luhur.", qoidah_arab: "وَالضَّادُ مِنْ حَافَتِهِ إِذْ وَلِيَا لَاضْرَاسَ مِنْ أَيْسَرَ أَوْ يُمْنَاهَا", qoidah: "Dhad (ض) miboga istithalah, isti\x27la, jeung ithbaq sahingga sorana kandel tur pinuh.", contoh: "ضَ ضُ ضِ بَضْ" },
  { id: 9, nomor: 9, nama: "Adnal Hafah (Ujung Sisi Letah)", bagian: "Al-Lisan", huruf: "ل", keterangan: "Kaluar ti tungtung sisi letah paadu jeung gusi luhur.", qoidah_arab: "وَاللَّامُ أَدْنَاهَا لِمُنْتَهَاهَا", qoidah: "Lam (ل) miboga tawassuth; kandel dina lafadz Allah lamun didahului fathah/dhammah, ipis lamun kasrah.", contoh: "لَ لُ لِ بَلْ" },
  { id: 10, nomor: 10, nama: "Tharful Lisan (Ujung Letah - Nun)", bagian: "Al-Lisan", huruf: "ن", keterangan: "Kaluar ti tungtung letah paadu jeung gusi luhur.", qoidah_arab: "وَالنُّونُ مِنْ طَرْفِهِ تَحْتُ اجْعَلُوا", qoidah: "Nun (ن) miboga tawassuth sarta ghunnah anu nempel dina awak hurufna.", contoh: "نَ نُ نِ بَنْ" },
  { id: 11, nomor: 11, nama: "Tharful Lisan (Ujung Letah - Ra)", bagian: "Al-Lisan", huruf: "ر", keterangan: "Kaluar ti tungtung letah rada melengkung ka gusi luhur.", qoidah_arab: "وَالرَّا يُدَانِيهِ لِظَهْرٍ أَدْخَلُوا", qoidah: "Ra (ر) miboga takrir saeutik; kandel lamun fathah/dhammah (atawa sukun sanggeusna), ipis lamun kasrah.", contoh: "رَ رُ رِ بَرْ" },
  { id: 12, nomor: 12, nama: "Tharful Lisan (Pangkal Huntu Seri Luhur)", bagian: "Al-Lisan", huruf: "ط ، د ، ت", keterangan: "Kaluar ti tungtung letah paadu jeung pangkal huntu seri luhur.", qoidah_arab: "وَالطَّاءُ وَالدَّالُ وَتَا مِنْهُ وَمِنْ عُلْيَا الثَّنَايَا", qoidah: "Tha (ط) kandel & qalqalah; Dal (د) qalqalah lamun sukun; Ta (ت) miboga hams.", contoh: "طَ طُ طِ بَطْ — دَ دُ دِ بَدْ — تَ تُ تِ بَتْ" },
  { id: 13, nomor: 13, nama: "Tharful Lisan (Huntu Seri Handap)", bagian: "Al-Lisan", huruf: "ص ، ز ، س", keterangan: "Kaluar ti tungtung letah ngarah ka huntu seri handap.", qoidah_arab: "صَفِيرُهَا مُسْتَكِنٌّ مِنْهُ وَمِنْ فَوْقِ الثَّنَايَا السُّفْلَى", qoidah: "Katilu huruf ieu miboga sifat shafir (sora desis); Shad (ص) kandel, sedengkeun Zay (ز) jeung Sin (س) ipis.", contoh: "صَ صُ صِ بَصْ — زَ زُ زِ بَزْ — سَ سُ سِ بَسْ" },
  { id: 14, nomor: 14, nama: "Tharful Lisan (Ujung Huntu Seri Luhur)", bagian: "Al-Lisan", huruf: "ظ ، ذ ، ث", keterangan: "Kaluar ti tungtung letah paadu jeung tungtung huntu seri luhur.", qoidah_arab: "وَالظَّاءُ وَالذَّالُ وَثَا لِلْعُلْيَا مِنْ طَرَفَيْهِمَا", qoidah: "Zha (ظ) kandel (isti\x27la & ithbaq), sedengkeun Dzal (ذ) jeung Tsa (ث) ipis; Tsa miboga hams.", contoh: "ظَ ظُ ظِ بَظْ — ذَ ذُ ذِ بَذْ — ثَ ثُ ثِ بَثْ" },
  { id: 15, nomor: 15, nama: "Asy-Syafatain (Dua Biwir - Fa)", bagian: "Asy-Syafatain", huruf: "ف", keterangan: "Kaluar ti bagian jero biwir handap paadu jeung tungtung huntu seri luhur.", qoidah_arab: "فَمِنْ بِطْنِ الشَّفَةِ الْفَا", qoidah: "Fa (ف) dibaca ipis tur miboga sifat hams nalika sukun.", contoh: "فَ فُ فِ بَفْ" },
  { id: 16, nomor: 16, nama: "Asy-Syafatain (Dua Biwir - Wau, Ba, Mim)", bagian: "Asy-Syafatain", huruf: "و ، ب ، م", keterangan: "Kaluar ku cara ngabunderkeun atawa merapetkeun dua biwir.", qoidah_arab: "لِلشَّفَتَيْنِ الْوَاوُ بَاءٌ مِيمُ", qoidah: "Wau (و) ipis tur lemes; Ba (ب) qalqalah lamun sukun; Mim (م) miboga ghunnah.", contoh: "وَ وُ وِ بَوْ — بَ بُ بِ بَبْ — مَ مُ مِ بَمْ" },
  { id: 17, nomor: 17, nama: "Al-Khaisyum (Pangkal Hidung)", bagian: "Muqoddar", huruf: "غنة (نّ ، مّ)", keterangan: "Sora dengung anu kaluar tina pangkal irung.", qoidah_arab: "وَغُنَّةٌ مَخْرَجُهَا الْخَيْشُومُ", qoidah: "Ghunnah mangaruhan nun/mim tasydid, idgham bighunnah, ikhfa, jeung iqlab kalawan kadar dengung 2 harakat.", contoh: "إِنَّ — ثُمَّ — مِن مَّاءٍ" }
];
function readCache(): MakhrojRow[] { if (typeof window === "undefined") return []; try { const r = window.localStorage.getItem(CACHE_KEY); if (!r) return []; const d = JSON.parse(r) as { data?: MakhrojRow[] }; return Array.isArray(d.data) && d.data.length > 0 ? d.data : []; } catch { return []; } }
function writeCache(rows: MakhrojRow[]): void { if (typeof window === "undefined") return; try { window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: rows })); } catch {} }
export default function MakhorijulHurufPage() {
  const [items, setItems] = useState<MakhrojRow[]>(() => { const c = readCache(); return c.length > 0 ? c : FALLBACK_MAKHROJ; });
  const [sourceLabel, setSourceLabel] = useState<string>("Siap Offline");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedModal, setSelectedModal] = useState<{ item: MakhrojRow; idx: number } | null>(null);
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
    const qoidahArab = String(item.qoidah_arab ?? "");
    const qoidah = String(item.qoidah ?? item.kaidah ?? item.rule ?? "");
    const contoh = String(item.contoh ?? "");
    const entryId = `makhraj-${item.id ?? num}`;
    return { num, nama, bagian, huruf, keterangan, qoidahArab, qoidah, contoh, entryId };
  }
  function onSelect(item: MakhrojRow, idx: number) {
    const m = meta(item, idx); setActiveId(m.entryId); setSelectedModal({ item, idx });
    recordReadingProgress({ id: m.entryId, module: "makhorijul-huruf", title: `No. ${m.num} — ${m.nama}`, subtitle: m.huruf || m.bagian, href: "/islamic/tahsin/makhorijul-huruf", anchorId: m.entryId });
  }
  function onBookmark(e: React.MouseEvent<HTMLButtonElement>, item: MakhrojRow, idx: number) {
    e.stopPropagation(); const m = meta(item, idx);
    toggleBookmarkEntry({ id: m.entryId, module: "makhorijul-huruf", title: `No. ${m.num} — ${m.nama}`, subtitle: m.huruf || m.bagian, href: "/islamic/tahsin/makhorijul-huruf", anchorId: m.entryId });
  }
  const modalMeta = selectedModal ? meta(selectedModal.item, selectedModal.idx) : null;
  return (
    <div className="mx-auto max-w-4xl space-y-3 px-4 py-5 text-white">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
        <span>{`Menampilkan ${items.length} data Makhorijul Huruf`}</span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">{sourceLabel}</span>
      </div>
      {items.map((item, idx) => {
        const m = meta(item, idx); const sel = activeId === m.entryId; const bm = bookmarkedIds.includes(m.entryId);
        return (<article key={String(item.id ?? m.entryId)} id={m.entryId} onClick={() => onSelect(item, idx)} className={`scroll-mt-24 cursor-pointer rounded-2xl border p-4 transition ${sel ? "border-emerald-400 bg-emerald-950/50" : "border-slate-800 bg-slate-900/80 hover:border-slate-700"}`}><div className="flex items-start justify-between gap-3"><div><span className="text-xs font-bold text-emerald-400">No. {m.num} • {m.bagian}</span><h2 className="mt-0.5 text-sm font-bold text-slate-100">{m.nama}</h2></div><button type="button" onClick={(e) => onBookmark(e, item, idx)} className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${bm ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{bm ? "Tersimpan" : "Simpan"}</button></div>{m.huruf && <p dir="rtl" className="mt-2 font-serif text-base font-bold text-emerald-200">{m.huruf}</p>}{m.keterangan && <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.keterangan}</p>}{m.qoidahArab && <p dir="rtl" className="mt-2 rounded-lg border border-slate-700/70 bg-slate-950/70 px-3 py-2 text-right font-serif text-sm font-semibold text-amber-200">{m.qoidahArab}</p>}{m.qoidah && <p className="mt-2 rounded-lg border border-emerald-800/40 bg-emerald-950/30 px-3 py-2 text-xs leading-relaxed text-emerald-200"><span className="font-bold text-emerald-300">Qoidah: </span>{m.qoidah}</p>}<p className="mt-2 text-[11px] font-medium text-emerald-400/90">Ketuk untuk buka detail & contoh →</p></article>);
      })}
      {selectedModal && modalMeta && (
        <div onClick={() => setSelectedModal(null)} className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-4 rounded-2xl border border-emerald-500/40 bg-slate-900 p-5 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div><span className="text-xs font-bold text-emerald-400">No. {modalMeta.num} • {modalMeta.bagian}</span><h3 className="mt-1 text-base font-bold text-white">{modalMeta.nama}</h3></div>
              <button type="button" onClick={() => setSelectedModal(null)} className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-700">Tutup</button>
            </div>
            {modalMeta.huruf && <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-right"><p className="text-[11px] text-slate-400">Huruf Makhraj</p><p dir="rtl" className="mt-1 font-serif text-xl font-bold text-emerald-300">{modalMeta.huruf}</p></div>}
            {modalMeta.keterangan && <div className="space-y-1"><p className="text-xs font-semibold text-slate-300">Keterangan Tempat Keluar Huruf</p><p className="text-xs leading-relaxed text-slate-200">{modalMeta.keterangan}</p></div>}
            {modalMeta.qoidahArab && <div className="rounded-xl border border-amber-600/30 bg-slate-950/80 p-3 text-right"><p className="text-[11px] font-semibold text-amber-300">Qoidah (Arab)</p><p dir="rtl" className="mt-1 font-serif text-lg font-bold text-amber-200">{modalMeta.qoidahArab}</p></div>}
            {modalMeta.qoidah && <div className="rounded-xl border border-emerald-700/40 bg-emerald-950/40 p-3"><p className="text-xs font-bold text-emerald-300">Qoidah</p><p className="mt-1 text-xs leading-relaxed text-emerald-100">{modalMeta.qoidah}</p></div>}
            {modalMeta.contoh && <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"><p className="text-[11px] font-semibold text-emerald-300">Contoh Latihan Pelafalan</p><p dir="rtl" className="mt-1 text-right font-serif text-lg font-bold text-white">{modalMeta.contoh}</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
