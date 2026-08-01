"use client";

import { LogOut, Moon, Search, Sun, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase/client";
import { NotificationBell } from "./NotificationBell";

export function Topbar() {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-card px-4 sm:gap-4 sm:px-6">
      <h1 className="text-lg font-bold text-foreground">Painel</h1>

      <div className="hidden flex-1 justify-center md:flex">
        <div className="flex w-full max-w-md items-center gap-2 rounded-control bg-muted px-3 py-2 focus-within:ring-2 focus-within:ring-primary/40">
          <Search size={16} className="text-muted-foreground" />
          <input
            placeholder="Buscar compromissos..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <NotificationBell />
        <button
          onClick={toggleTheme}
          aria-label="Alternar tema"
          className="flex h-10 w-10 items-center justify-center rounded-control bg-muted text-muted-foreground hover:text-foreground"
        >
          {theme === "dark" ? <Sun size={18} className="text-warning" /> : <Moon size={18} />}
        </button>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-white">
          <User size={18} />
        </div>
        <button
          onClick={handleLogout}
          aria-label="Sair"
          className="flex h-10 w-10 items-center justify-center rounded-control bg-muted text-muted-foreground hover:text-danger"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
