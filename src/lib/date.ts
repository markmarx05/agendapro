export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export type MonthCell = { date: Date; isCurrentMonth: boolean };

// Monta a grade de 6 semanas (42 dias) que cobre o mês da data de referência,
// incluindo os dias do fim do mês anterior e início do próximo para completar as semanas.
export function buildMonthGrid(reference: Date): MonthCell[] {
  const year = reference.getFullYear();
  const month = reference.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 = domingo
  const gridStart = addDays(firstOfMonth, -startWeekday);

  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(gridStart, i);
    return { date, isCurrentMonth: date.getMonth() === month };
  });
}

export function formatMonthYear(date: Date): string {
  const label = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Rótulos de dia da semana (DOM, SEG, ...) — 4 de jan de 2023 foi uma quarta,
// então começamos em 1 de jan de 2023, que foi domingo.
export function weekdayLabels(): string[] {
  const sunday = new Date(2023, 0, 1);
  return Array.from({ length: 7 }, (_, i) =>
    addDays(sunday, i)
      .toLocaleDateString("pt-BR", { weekday: "short" })
      .toUpperCase()
      .replace(".", "")
  );
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

// Domingo da semana que contém a data (à meia-noite).
export function startOfWeek(date: Date): Date {
  return startOfDay(addDays(date, -date.getDay()));
}

export function formatWeekRange(start: Date, end: Date): string {
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const startLabel = start.toLocaleDateString("pt-BR", sameMonth ? { day: "2-digit" } : { day: "2-digit", month: "short" });
  const endLabel = end.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
  return `${startLabel} – ${endLabel}`;
}

export function formatDayLong(date: Date): string {
  const label = date.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatDayShort(date: Date): string {
  const label = date.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
