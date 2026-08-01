"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, CalendarCheck, ChevronRight, LogOut, Moon, Sun, Tag, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { label: "Compromissos", href: "/compromissos", icon: CalendarCheck },
  { label: "Categorias", href: "/categorias", icon: Tag },
  { label: "Relatórios", href: "/relatorios", icon: BarChart3 },
];

export default function MaisPage() {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [profile, setProfile] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (!user) return;
      setProfile({
        name: (user.user_metadata?.name as string | undefined) ?? user.email!.split("@")[0],
        email: user.email!,
      });
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-foreground">Mais</h2>

      <Card className="flex items-center gap-3 p-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-white">
          <User size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-foreground">{profile?.name ?? "..."}</div>
          <div className="truncate text-xs text-muted-foreground">{profile?.email ?? ""}</div>
        </div>
      </Card>

      <Card className="divide-y divide-border overflow-hidden">
        {LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className="flex items-center gap-3 p-4 hover:bg-muted">
              <Icon size={18} className="text-muted-foreground" />
              <span className="flex-1 text-sm text-foreground">{link.label}</span>
              <ChevronRight size={16} className="text-muted-foreground" />
            </Link>
          );
        })}
      </Card>

      <Card className="flex items-center justify-between p-4">
        <span className="text-sm text-foreground">Tema</span>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 rounded-control bg-muted px-3 py-1.5 text-sm font-medium text-foreground"
        >
          {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
          {theme === "dark" ? "Escuro" : "Claro"}
        </button>
      </Card>

      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-control border border-danger/30 bg-danger/10 p-3 text-sm font-medium text-danger"
      >
        <LogOut size={16} />
        Sair
      </button>
    </div>
  );
}
