"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { mobileNavItems } from "./navItems";

const [left, right] = [mobileNavItems.slice(0, 2), mobileNavItems.slice(2)];

export function MobileNav() {
  const pathname = usePathname();

  function renderItem(item: (typeof mobileNavItems)[number]) {
    const isActive = item.href !== null && pathname.startsWith(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.label}
        href={item.href!}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
          isActive ? "text-primary" : "text-muted-foreground"
        )}
      >
        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
        {item.label}
      </Link>
    );
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch border-t border-border bg-card lg:hidden">
      {left.map(renderItem)}

      <div className="flex flex-1 items-center justify-center">
        <Link
          href="/compromissos"
          aria-label="Novo compromisso"
          className="flex h-14 w-14 -translate-y-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card"
        >
          <Plus size={24} />
        </Link>
      </div>

      {right.map(renderItem)}
    </nav>
  );
}
