"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type ClientLink = { id: string; name: string; color: string };

const nav = [
  { href: "/board", label: "Design Board", icon: "▦" },
  { href: "/clients", label: "Client Folders", icon: "📁" },
  { href: "/team", label: "Team", icon: "👥" },
];

export function Sidebar({ clients }: { clients: ClientLink[] }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="w-60 shrink-0 border-r border-slate-200 bg-white flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200">
        <Link href="/board" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white font-bold">
            A
          </span>
          <span className="font-semibold text-slate-900">Adgency CRM</span>
        </Link>
      </div>

      <nav className="p-3 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive(item.href)
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="text-base leading-none">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Clients
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5">
        {clients.length === 0 && (
          <p className="px-3 py-2 text-sm text-slate-400">No clients yet</p>
        )}
        {clients.map((c) => (
          <Link
            key={c.id}
            href={`/clients/${c.id}`}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${
              pathname === `/clients/${c.id}`
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: c.color }}
            />
            <span className="truncate">{c.name}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
