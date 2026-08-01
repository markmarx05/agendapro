import {
  LayoutDashboard,
  Calendar,
  CalendarCheck,
  ListTodo,
  Tag,
  BarChart3,
  Settings,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  icon: LucideIcon;
  href: string | null; // null = ainda não implementado ("Em breve")
};

// Sidebar completa (desktop) — mostra tudo direto, sem precisar de um menu "Mais".
export const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Calendário", icon: Calendar, href: "/calendario" },
  { label: "Compromissos", icon: CalendarCheck, href: "/compromissos" },
  { label: "Tarefas", icon: ListTodo, href: "/tarefas" },
  { label: "Categorias", icon: Tag, href: "/categorias" },
  { label: "Relatórios", icon: BarChart3, href: "/relatorios" },
  { label: "Configurações", icon: Settings, href: null },
];

// Barra inferior (mobile) — só cabem os principais; o resto fica em "Mais".
export const mobileNavItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Calendário", icon: Calendar, href: "/calendario" },
  { label: "Tarefas", icon: ListTodo, href: "/tarefas" },
  { label: "Mais", icon: MoreHorizontal, href: "/mais" },
];
