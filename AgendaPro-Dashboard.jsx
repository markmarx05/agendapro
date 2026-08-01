import React, { useState, useMemo } from "react";
import {
  LayoutDashboard, Calendar as CalendarIcon, CalendarDays, ListTodo,
  Tag, Users, BarChart3, Bell, Settings, Plug, Search, Sun, Moon,
  ChevronLeft, ChevronRight, ChevronDown, Clock, CalendarCheck,
  Timer, TrendingUp, Plus, CheckCircle2, MoreHorizontal,
} from "lucide-react";
import { PieChart, Pie, Cell } from "recharts";

/* ---------------------------------------------------------------- tokens */
const brand = {
  primary: "#2563EB",
  secondary: "#7C3AED",
  green: "#10B981",
  red: "#EF4444",
  amber: "#F59E0B",
};

const categories = {
  Trabalho: "#2563EB",
  "Reuniões": "#7C3AED",
  "Saúde": "#10B981",
  Estudos: "#F59E0B",
  Outros: "#64748B",
};

function tokens(dark) {
  return dark
    ? {
        bg: "#0F172A",
        surface: "#1E293B",
        surfaceMuted: "#172033",
        sidebar: "#111827",
        border: "#334155",
        borderSoft: "#293548",
        text: "#F1F5F9",
        textMuted: "#94A3B8",
        textFaint: "#64748B",
        activeBg: "rgba(37,99,235,0.16)",
        hover: "rgba(148,163,184,0.08)",
        shadow: "0 1px 3px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.25)",
      }
    : {
        bg: "#F8FAFC",
        surface: "#FFFFFF",
        surfaceMuted: "#F1F5F9",
        sidebar: "#FFFFFF",
        border: "#E2E8F0",
        borderSoft: "#EEF2F6",
        text: "#0F172A",
        textMuted: "#64748B",
        textFaint: "#94A3B8",
        activeBg: "#EFF6FF",
        hover: "#F1F5F9",
        shadow: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
      };
}

const soft = (hex, a = "22") => hex + a;
const FONT =
  "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/* ---------------------------------------------------------------- data */
const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Calendário", icon: CalendarIcon },
  { label: "Compromissos", icon: CalendarCheck },
  { label: "Tarefas", icon: ListTodo },
  { label: "Categorias", icon: Tag },
  { label: "Participantes", icon: Users },
  { label: "Relatórios", icon: BarChart3 },
  { label: "Notificações", icon: Bell, badge: 12 },
  { label: "Integrações", icon: Plug },
  { label: "Configurações", icon: Settings },
];

const upcoming = [
  { title: "Reunião de Projeto", time: "10:30 - 11:30", cat: "Trabalho" },
  { title: "Almoço com Cliente", time: "12:30 - 13:30", cat: "Reuniões" },
  { title: "Academia", time: "18:00 - 19:00", cat: "Saúde" },
  { title: "Estudar Marketing", time: "20:00 - 21:30", cat: "Estudos" },
];

const today = [
  { at: "09:00", title: "Revisão de Documentos", span: "09:00 - 10:00", cat: "Trabalho" },
  { at: "10:30", title: "Reunião de Projeto", span: "10:30 - 11:30", cat: "Trabalho", status: "Em andamento" },
  { at: "12:30", title: "Almoço com Cliente", span: "12:30 - 13:30", cat: "Reuniões" },
  { at: "15:00", title: "Apresentação Comercial", span: "15:00 - 16:00", cat: "Trabalho" },
  { at: "16:30", title: "Follow up e E-mails", span: "16:30 - 17:30", cat: "Estudos" },
];

const initialTasks = [
  { label: "Enviar relatório mensal", when: "Hoje", accent: brand.red, done: false },
  { label: "Preparar apresentação", when: "Amanhã", accent: brand.amber, done: false },
  { label: "Estudar novas métricas", when: "17 Mai", done: false },
  { label: "Ler livro: Atomic Habits", when: "19 Mai", done: false },
];

const donut = [
  { name: "Trabalho", h: "18h", pct: 51, value: 18 },
  { name: "Reuniões", h: "7h", pct: 20, value: 7 },
  { name: "Estudos", h: "5h", pct: 14, value: 5 },
  { name: "Saúde", h: "3h", pct: 9, value: 3 },
  { name: "Outros", h: "2h", pct: 6, value: 2 },
];

const summary = [
  { icon: Clock, label: "Horas ocupadas", value: "28h 45m" },
  { icon: Timer, label: "Horas livres", value: "15h 15m" },
  { icon: TrendingUp, label: "Produtividade", value: "82%", trend: "+12%" },
  { icon: CheckCircle2, label: "Concluídos", value: "23 eventos" },
];

const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const WEEKDAYS = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];
const TODAY = { y: 2025, m: 4, d: 15 };
const EVENT_DAYS = new Set([2, 13, 14, 15, 20, 21, 22, 29]); // dots for May 2025

function buildGrid(year, month) {
  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = startWeekday - 1; i >= 0; i--) cells.push({ day: prevDays - i, current: false });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, current: true });
  while (cells.length % 7 !== 0) cells.push({ day: cells.length - startWeekday - daysInMonth + 1, current: false });
  return cells;
}

/* ---------------------------------------------------------------- ui bits */
function Badge({ children, color, t }) {
  return (
    <span
      className="inline-flex items-center rounded-full text-xs font-medium"
      style={{ padding: "3px 10px", color, background: soft(color, t.dark ? "26" : "1f") }}
    >
      {children}
    </span>
  );
}

function Card({ t, children, style, className = "" }) {
  return (
    <div
      className={"rounded-2xl " + className}
      style={{ background: t.surface, border: `1px solid ${t.border}`, boxShadow: t.shadow, ...style }}
    >
      {children}
    </div>
  );
}

function SectionHead({ t, title, action, right }) {
  return (
    <div className="flex items-center justify-between px-5 pt-5 pb-3">
      <h3 className="text-sm font-semibold" style={{ color: t.text }}>{title}</h3>
      {right}
      {action && (
        <button className="text-xs font-medium" style={{ color: brand.primary }}>{action}</button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- sidebar */
function Sidebar({ t, active, setActive, dark, setDark }) {
  const [hover, setHover] = useState(null);
  return (
    <aside
      className="hidden lg:flex flex-col shrink-0"
      style={{ width: 244, background: t.sidebar, borderRight: `1px solid ${t.border}`, height: "100%" }}
    >
      <div className="flex items-center gap-2 px-5" style={{ height: 68 }}>
        <div className="flex items-center justify-center rounded-xl" style={{ width: 34, height: 34, background: brand.primary }}>
          <CalendarDays size={19} color="#fff" />
        </div>
        <span className="text-lg font-bold tracking-tight" style={{ color: t.text }}>
          Agenda<span style={{ color: brand.primary }}>Pro</span>
        </span>
      </div>

      <nav className="flex-1 px-3 mt-2 space-y-0.5 overflow-y-auto">
        {navItems.map((it) => {
          const on = active === it.label;
          const hov = hover === it.label;
          const Icon = it.icon;
          return (
            <button
              key={it.label}
              onClick={() => setActive(it.label)}
              onMouseEnter={() => setHover(it.label)}
              onMouseLeave={() => setHover(null)}
              className="flex items-center gap-3 w-full rounded-xl text-sm font-medium"
              style={{
                padding: "9px 12px",
                color: on ? brand.primary : t.textMuted,
                background: on ? t.activeBg : hov ? t.hover : "transparent",
                transition: "background .15s, color .15s",
              }}
            >
              <Icon size={18} strokeWidth={2} />
              <span className="flex-1 text-left">{it.label}</span>
              {it.badge && (
                <span className="text-[10px] font-semibold rounded-full text-white flex items-center justify-center"
                  style={{ background: brand.red, minWidth: 18, height: 18, padding: "0 5px" }}>
                  {it.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3">
        <div className="flex items-center gap-2.5 rounded-xl p-2.5" style={{ background: t.surfaceMuted }}>
          <div className="rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
            style={{ width: 36, height: 36, background: brand.secondary }}>CA</div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate" style={{ color: t.text }}>Carlos Almeida</div>
            <div className="text-xs truncate" style={{ color: t.textMuted }}>carlos@email.com</div>
          </div>
          <ChevronDown size={16} style={{ color: t.textFaint }} />
        </div>

        <div className="flex items-center justify-between mt-3 px-1">
          <span className="text-xs font-medium" style={{ color: dark ? t.textMuted : t.text }}>Claro</span>
          <button
            onClick={() => setDark((d) => !d)}
            className="relative rounded-full"
            style={{ width: 44, height: 24, background: dark ? brand.primary : "#CBD5E1", transition: "background .2s" }}
            aria-label="Alternar tema"
          >
            <span className="absolute rounded-full bg-white"
              style={{ width: 18, height: 18, top: 3, left: dark ? 23 : 3, transition: "left .2s", boxShadow: "0 1px 2px rgba(0,0,0,.3)" }} />
          </button>
          <span className="text-xs font-medium" style={{ color: dark ? t.text : t.textMuted }}>Escuro</span>
        </div>
      </div>
    </aside>
  );
}

/* ---------------------------------------------------------------- topbar */
function TopBar({ t, dark, setDark }) {
  const [focus, setFocus] = useState(false);
  return (
    <header className="flex items-center gap-4 px-6 shrink-0"
      style={{ height: 68, borderBottom: `1px solid ${t.border}`, background: t.surface }}>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-lg font-bold leading-tight" style={{ color: t.text }}>
          <span className="truncate">Bom dia, Carlos!</span> <span>👋</span>
        </div>
        <div className="text-xs" style={{ color: t.textMuted }}>Quinta-feira, 15 de maio de 2025</div>
      </div>

      <div className="flex-1 flex justify-center">
        <div className="flex items-center gap-2 rounded-xl w-full"
          style={{
            maxWidth: 420, padding: "9px 12px", background: t.surfaceMuted,
            border: `1px solid ${focus ? brand.primary : "transparent"}`,
            boxShadow: focus ? `0 0 0 3px ${soft(brand.primary, "22")}` : "none",
            transition: "border .15s, box-shadow .15s",
          }}>
          <Search size={16} style={{ color: t.textFaint }} />
          <input
            placeholder="Buscar compromissos..."
            onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: t.text }}
          />
          <kbd className="text-[11px] rounded px-1.5 py-0.5 font-sans"
            style={{ color: t.textFaint, border: `1px solid ${t.border}` }}>⌘K</kbd>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="relative rounded-xl flex items-center justify-center"
          style={{ width: 40, height: 40, background: t.surfaceMuted }}>
          <Bell size={18} style={{ color: t.textMuted }} />
          <span className="absolute text-[10px] font-semibold text-white rounded-full flex items-center justify-center"
            style={{ top: 4, right: 4, minWidth: 16, height: 16, background: brand.red, padding: "0 4px" }}>12</span>
        </button>
        <button onClick={() => setDark((d) => !d)} className="rounded-xl flex items-center justify-center"
          style={{ width: 40, height: 40, background: t.surfaceMuted }} aria-label="Alternar tema">
          {dark ? <Sun size={18} style={{ color: brand.amber }} /> : <Moon size={18} style={{ color: t.textMuted }} />}
        </button>
        <div className="rounded-full flex items-center justify-center text-white text-sm font-semibold"
          style={{ width: 40, height: 40, background: brand.secondary }}>CA</div>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- stat cards */
function StatCards({ t }) {
  const cards = [
    { icon: CalendarIcon, tint: brand.primary, label: "Eventos hoje", value: "6", sub: "↑ 20% vs ontem", up: true },
    { icon: CalendarDays, tint: brand.secondary, label: "Eventos da semana", value: "18", sub: "↑ 15% vs semana passada", up: true },
    { icon: CalendarCheck, tint: brand.green, label: "Próximo compromisso", value: "10:30", sub: "Reunião de Projeto" },
    { icon: Clock, tint: brand.amber, label: "Horários livres", value: "3", sub: "Próximos horários livres" },
  ];
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(4, minmax(0,1fr))" }}>
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.label} t={t} className="p-4">
            <div className="flex items-start justify-between">
              <div className="rounded-xl flex items-center justify-center" style={{ width: 42, height: 42, background: soft(c.tint, t.dark ? "26" : "1a") }}>
                <Icon size={20} color={c.tint} />
              </div>
            </div>
            <div className="mt-3 text-sm" style={{ color: t.textMuted }}>{c.label}</div>
            <div className="text-2xl font-bold mt-0.5" style={{ color: t.text }}>{c.value}</div>
            <div className="text-xs mt-1" style={{ color: c.up ? brand.green : t.textFaint }}>{c.sub}</div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- upcoming */
function Upcoming({ t }) {
  const [hover, setHover] = useState(null);
  return (
    <Card t={t}>
      <SectionHead t={t} title="Próximos compromissos" action="Ver todos" />
      <div className="px-3 pb-3 space-y-1">
        {upcoming.map((e, i) => {
          const c = categories[e.cat];
          return (
            <div key={i}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              className="flex items-center gap-3 rounded-xl p-2.5"
              style={{ background: hover === i ? t.hover : "transparent", transition: "background .15s", cursor: "pointer" }}>
              <span className="rounded-full shrink-0" style={{ width: 8, height: 8, background: c }} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate" style={{ color: t.text }}>{e.title}</div>
                <div className="text-xs" style={{ color: t.textMuted }}>{e.time}</div>
              </div>
              <Badge color={c} t={t}>{e.cat}</Badge>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- calendar */
function MiniCalendar({ t }) {
  const [view, setView] = useState({ y: TODAY.y, m: TODAY.m });
  const [sel, setSel] = useState({ ...TODAY });
  const grid = useMemo(() => buildGrid(view.y, view.m), [view]);
  const isMay25 = view.y === 2025 && view.m === 4;

  const go = (delta) => {
    let m = view.m + delta, y = view.y;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    setView({ y, m });
  };

  return (
    <Card t={t}>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-1">
          <button onClick={() => go(-1)} className="rounded-lg flex items-center justify-center"
            style={{ width: 30, height: 30, color: t.textMuted }}><ChevronLeft size={18} /></button>
          <button onClick={() => go(1)} className="rounded-lg flex items-center justify-center"
            style={{ width: 30, height: 30, color: t.textMuted }}><ChevronRight size={18} /></button>
        </div>
        <div className="text-sm font-semibold" style={{ color: t.text }}>{MONTHS[view.m]} {view.y}</div>
        <button onClick={() => { setView({ y: TODAY.y, m: TODAY.m }); setSel({ ...TODAY }); }}
          className="text-xs font-medium rounded-lg px-2.5 py-1" style={{ color: brand.primary, background: t.activeBg }}>Hoje</button>
      </div>
      <div className="px-4 pb-5">
        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-[11px] font-medium py-1" style={{ color: t.textFaint }}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {grid.map((cell, i) => {
            const selected = cell.current && isMay25 && cell.day === sel.d && view.m === sel.m && view.y === sel.y;
            const hasEvent = cell.current && isMay25 && EVENT_DAYS.has(cell.day);
            return (
              <button key={i}
                onClick={() => cell.current && setSel({ y: view.y, m: view.m, d: cell.day })}
                className="mx-auto relative flex items-center justify-center rounded-full text-sm"
                style={{
                  width: 34, height: 34,
                  color: selected ? "#fff" : cell.current ? t.text : t.textFaint,
                  background: selected ? brand.primary : "transparent",
                  fontWeight: selected ? 600 : 400,
                  cursor: cell.current ? "pointer" : "default",
                }}>
                {cell.day}
                {hasEvent && !selected && (
                  <span className="absolute rounded-full" style={{ width: 4, height: 4, bottom: 4, background: brand.primary }} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- today schedule */
function TodaySchedule({ t }) {
  const [hover, setHover] = useState(null);
  return (
    <Card t={t}>
      <SectionHead t={t} title="Compromissos de hoje"
        right={<span className="text-xs rounded-full px-2.5 py-1" style={{ color: t.textMuted, background: t.surfaceMuted }}>6 eventos</span>} />
      <div className="px-3 pb-2 space-y-0.5">
        {today.map((e, i) => {
          const c = categories[e.cat];
          return (
            <div key={i}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              className="flex gap-3 rounded-xl p-2.5"
              style={{ background: hover === i ? t.hover : "transparent", transition: "background .15s", cursor: "pointer" }}>
              <div className="text-xs font-medium pt-0.5 tabular-nums" style={{ color: t.textMuted, width: 40 }}>{e.at}</div>
              <div className="rounded-full mt-1 shrink-0" style={{ width: 3, background: c }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium truncate" style={{ color: t.text }}>{e.title}</span>
                  {e.status && <Badge color={brand.primary} t={t}>{e.status}</Badge>}
                </div>
                <div className="text-xs" style={{ color: t.textMuted }}>{e.span}</div>
              </div>
            </div>
          );
        })}
        <div className="flex items-center gap-2 px-2.5 py-2 text-xs" style={{ color: t.textFaint }}>
          <Plus size={14} /> 1 evento à noite
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- tasks */
function Tasks({ t }) {
  const [tasks, setTasks] = useState(initialTasks);
  const toggle = (i) => setTasks((ts) => ts.map((x, j) => (j === i ? { ...x, done: !x.done } : x)));
  const pending = tasks.filter((x) => !x.done).length;
  return (
    <Card t={t}>
      <SectionHead t={t} title="Tarefas pendentes"
        right={<span className="text-xs" style={{ color: t.textMuted }}>{pending} tarefas</span>} />
      <div className="px-3 pb-2 space-y-0.5">
        {tasks.map((task, i) => (
          <button key={i} onClick={() => toggle(i)}
            className="flex items-center gap-3 w-full rounded-xl p-2.5 text-left"
            style={{ transition: "background .15s" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = t.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
            <span className="rounded-md flex items-center justify-center shrink-0"
              style={{ width: 18, height: 18, border: `2px solid ${task.done ? brand.green : t.border}`, background: task.done ? brand.green : "transparent", transition: "all .15s" }}>
              {task.done && <CheckCircle2 size={12} color="#fff" strokeWidth={3} />}
            </span>
            <span className="flex-1 text-sm" style={{ color: task.done ? t.textFaint : t.text, textDecoration: task.done ? "line-through" : "none" }}>{task.label}</span>
            <span className="text-xs font-medium" style={{ color: task.accent || t.textMuted }}>{task.when}</span>
          </button>
        ))}
      </div>
      <div className="px-5 pb-4 pt-1">
        <button className="text-xs font-medium" style={{ color: brand.primary }}>Ver todas as tarefas</button>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- week stats */
function WeekStats({ t }) {
  return (
    <Card t={t}>
      <div className="flex items-center justify-between px-5 pt-5 pb-1">
        <h3 className="text-sm font-semibold" style={{ color: t.text }}>Estatísticas da semana</h3>
        <span className="text-xs rounded-lg px-2.5 py-1 flex items-center gap-1"
          style={{ color: t.textMuted, background: t.surfaceMuted }}>Esta semana <ChevronDown size={13} /></span>
      </div>
      <div className="flex items-center gap-4 px-5 pb-5 pt-2">
        <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
          <PieChart width={130} height={130}>
            <Pie data={donut} dataKey="value" innerRadius={44} outerRadius={62} paddingAngle={2} stroke="none">
              {donut.map((d) => <Cell key={d.name} fill={categories[d.name]} />)}
            </Pie>
          </PieChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-lg font-bold" style={{ color: t.text }}>35h</div>
            <div className="text-[11px]" style={{ color: t.textMuted }}>Total</div>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {donut.map((d) => (
            <div key={d.name} className="flex items-center gap-2 text-sm">
              <span className="rounded-full shrink-0" style={{ width: 8, height: 8, background: categories[d.name] }} />
              <span className="flex-1" style={{ color: t.textMuted }}>{d.name}</span>
              <span className="font-medium tabular-nums" style={{ color: t.text }}>{d.h}</span>
              <span className="tabular-nums w-9 text-right" style={{ color: t.textFaint }}>{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- quick summary */
function QuickSummary({ t }) {
  return (
    <Card t={t}>
      <SectionHead t={t} title="Resumo rápido" />
      <div className="px-5 pb-2 space-y-3">
        {summary.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex items-center gap-3">
              <Icon size={16} style={{ color: t.textMuted }} />
              <span className="flex-1 text-sm" style={{ color: t.textMuted }}>{s.label}</span>
              <span className="text-sm font-semibold tabular-nums" style={{ color: t.text }}>{s.value}</span>
              {s.trend && <span className="text-xs font-medium flex items-center gap-0.5" style={{ color: brand.green }}><TrendingUp size={12} />{s.trend}</span>}
            </div>
          );
        })}
      </div>
      <div className="px-5 pb-4 pt-2">
        <button className="text-xs font-medium" style={{ color: brand.primary }}>Ver relatório completo</button>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- app */
export default function App() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const t = { ...tokens(dark), dark };

  return (
    <div style={{ fontFamily: FONT, background: t.bg, height: "100vh", transition: "background .2s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        *{box-sizing:border-box} ::-webkit-scrollbar{width:8px;height:8px}
        ::-webkit-scrollbar-thumb{background:${dark ? "#334155" : "#CBD5E1"};border-radius:8px}
        ::-webkit-scrollbar-track{background:transparent}`}</style>

      <div className="flex h-full">
        <Sidebar t={t} active={active} setActive={setActive} dark={dark} setDark={setDark} />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar t={t} dark={dark} setDark={setDark} />
          <main className="flex-1 overflow-y-auto p-6 space-y-4">
            <StatCards t={t} />
            <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1.15fr 1fr" }}>
              <Upcoming t={t} />
              <MiniCalendar t={t} />
              <TodaySchedule t={t} />
            </div>
            <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1.1fr 1fr" }}>
              <Tasks t={t} />
              <WeekStats t={t} />
              <QuickSummary t={t} />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
