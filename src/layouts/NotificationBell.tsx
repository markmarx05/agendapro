"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { formatTime } from "@/lib/date";
import { fetchJson } from "@/lib/fetchJson";

type DueNotification = {
  id: string;
  sendAt: string;
  event: { id: string; title: string; start: string };
};

const POLL_INTERVAL_MS = 30_000;

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<DueNotification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function load() {
      fetchJson<DueNotification[]>("/api/notifications")
        .then((result) => {
          if (result) setNotifications(result);
        })
        .catch((err) => console.error("Erro ao verificar lembretes:", err));
    }
    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function dismiss(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await fetchJson(`/api/notifications/${id}`, { method: "PATCH" });
    } catch (err) {
      console.error("Erro ao dispensar lembrete:", err);
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notificações"
        className="relative flex h-10 w-10 items-center justify-center rounded-control bg-muted text-muted-foreground hover:text-foreground"
      >
        <Bell size={18} />
        {notifications.length > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 z-20 mt-1 w-80 rounded-card border border-border bg-card shadow-card">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">Lembretes</h3>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Nenhum lembrete no momento.</p>
            )}
            {notifications.map((n) => (
              <div key={n.id} className="flex items-start gap-2 border-b border-border px-4 py-3 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <Link
                    href="/compromissos"
                    onClick={() => setOpen(false)}
                    className="block truncate text-sm font-medium text-foreground hover:text-primary"
                  >
                    {n.event.title}
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    Começa às {formatTime(new Date(n.event.start))}
                  </div>
                </div>
                <button
                  onClick={() => dismiss(n.id)}
                  className="shrink-0 text-xs font-medium text-primary hover:underline"
                >
                  Ok
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
