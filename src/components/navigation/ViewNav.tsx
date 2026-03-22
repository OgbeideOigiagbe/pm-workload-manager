"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { signOut } from "@/components/auth/api";

const NAV_ITEMS = [
  {
    href: "/today",
    label: "Today",
  },
  {
    href: "/projects",
    label: "Projects",
  },
  {
    href: "/tasks",
    label: "Tasks",
  },
  {
    href: "/week",
    label: "Week",
  },
  {
    href: "/wins",
    label: "Wins",
  },
  {
    href: "/settings/security",
    label: "Settings",
    matchPrefix: "/settings",
  },
] as const;

export function ViewNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await signOut();
    } finally {
      router.push("/signin");
      router.refresh();
      setIsLoggingOut(false);
    }
  }

  return (
    <nav className="flex flex-wrap items-center gap-2">
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href ||
          ("matchPrefix" in item &&
            item.matchPrefix !== undefined &&
            pathname.startsWith(item.matchPrefix));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-zinc-900 text-white"
                : "border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500 hover:text-zinc-950"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <button
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
        type="button"
        onClick={() => void handleLogout()}
        disabled={isLoggingOut}
      >
        {isLoggingOut ? "Signing Out..." : "Sign Out"}
      </button>
    </nav>
  );
}
