import type { ReactNode } from "react";
import { AppShell } from "@/layouts/AppShell";

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
