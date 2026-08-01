export type Period = "week" | "month";

export type ReportsData = {
  period: Period;
  from: string;
  to: string;
  occupiedHours: number;
  freeHours: number;
  totalCapacityHours: number;
  completed: number;
  cancelled: number;
  productivity: number | null;
  byCategory: { name: string; color: string; count: number; hours: number }[];
};
