export type DashboardEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  status: "CONFIRMED" | "IN_PROGRESS" | "CANCELLED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  category: { id: string; name: string; color: string };
};

export type DashboardTask = {
  id: string;
  title: string;
  dueDate: string | null;
  done: boolean;
};

export type DashboardData = {
  todayCount: number;
  weekCount: number;
  next: DashboardEvent | null;
  freeSlotsToday: number;
  upcoming: DashboardEvent[];
  today: DashboardEvent[];
  weekStats: {
    totalHours: number;
    byCategory: { name: string; color: string; hours: number; pct: number }[];
  };
  tasks: DashboardTask[];
};
