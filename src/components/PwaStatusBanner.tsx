"use client";
import React, { useEffect, useState } from "react";
export default function PwaStatusBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [lastSynced, setLastSynced] = useState<string>("");
  useEffect(() => {
    const formatNow = () => {
      try {
        return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date());
      } catch {
        return "";
      }
    };
    const updateOnline = () => {
      const online = typeof navigator !== "undefined" ? navigator.onLine : true;
      setIsOnline(online);
      if (online) setLastSynced(formatNow());
    };
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (!reg) return;
        if (reg.waiting) setWaitingWorker(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              setWaitingWorker(newWorker);
            }
          });
        });
      }).catch(() => {});
    }
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      }
    };
  }, []);
  function applyUpdate() {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  }
  if (isOnline && !waitingWorker) return null;
  return (
    <div className="mx-auto max-w-4xl px-4 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-slate-900/95 px-3.5 py-2.5 text-xs text-slate-100">
        <div className="flex items-center gap-2">
          <span className={`inline-block h-2 w-2 rounded-full ${isOnline ? "bg-emerald-400" : "bg-amber-400"}`} />
          {!isOnline ? (
            <span>Mode Offline aktif — data & bacaan tersimpan tetap bisa diakses{lastSynced ? ` (terakhir sinkron ${lastSynced})` : ""}.</span>
          ) : (
            <span>Versi terbaru aplikasi miffhood27 siap dipasang.</span>
          )}
        </div>
        {waitingWorker && (
          <button type="button" onClick={applyUpdate} className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-500">
            Perbarui Sekarang
          </button>
        )}
      </div>
    </div>
  );
}
