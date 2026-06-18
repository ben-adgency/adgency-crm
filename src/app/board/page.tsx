import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { taskInclude } from "@/lib/types";
import type { TaskWithRelations } from "@/lib/types";
import { TaskCard } from "@/components/TaskCard";
import { TaskDialog } from "@/components/TaskDialog";
import { MemberAvatar } from "@/components/ui";
import { STATUS_ORDER, STATUS_META } from "@/lib/constants";
import {
  currentWeekStart,
  parseWeekParam,
  weekParam,
  addWeeks,
  weekLabel,
  weekRangeLabel,
} from "@/lib/week";

type SP = Promise<{ week?: string; assignee?: string }>;

export default async function BoardPage({
  searchParams,
}: {
  searchParams: SP;
}) {
  const sp = await searchParams;
  const week = parseWeekParam(sp.week) ?? currentWeekStart();
  const assigneeId = sp.assignee || null;

  const [tasks, members, clients] = await Promise.all([
    prisma.task.findMany({
      where: {
        weekStart: week,
        parentId: null,
        ...(assigneeId ? { assigneeId } : {}),
      },
      include: taskInclude,
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
    prisma.member.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, color: true },
    }),
    prisma.client.findMany({
      where: { archived: false },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const buildUrl = (next: { week?: string; assignee?: string | null }) => {
    const params = new URLSearchParams();
    const w = next.week ?? weekParam(week);
    if (w) params.set("week", w);
    const a = next.assignee === undefined ? assigneeId : next.assignee;
    if (a) params.set("assignee", a);
    return `/board?${params.toString()}`;
  };

  const memberOptions = members.map((m) => ({ id: m.id, name: m.name }));
  const grouped = STATUS_ORDER.map((status) => ({
    status,
    items: (tasks as TaskWithRelations[]).filter((t) => t.status === status),
  }));

  const activeMember = members.find((m) => m.id === assigneeId);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Design Board
            </h1>
            <p className="text-sm text-slate-500">
              {activeMember
                ? `Personal view · ${activeMember.name}`
                : "All design tasks for the week"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={buildUrl({ week: weekParam(addWeeks(week, -1)) })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm hover:bg-slate-50"
            >
              ‹
            </Link>
            <div className="min-w-[160px] text-center">
              <div className="text-sm font-semibold text-slate-900">
                {weekLabel(week)}
              </div>
              <div className="text-xs text-slate-500">
                {weekRangeLabel(week)}
              </div>
            </div>
            <Link
              href={buildUrl({ week: weekParam(addWeeks(week, 1)) })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm hover:bg-slate-50"
            >
              ›
            </Link>
            <Link
              href={buildUrl({ week: weekParam(currentWeekStart()) })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              This week
            </Link>
            <TaskDialog
              clients={clients}
              members={memberOptions}
              defaultWeekStart={week}
            />
          </div>
        </div>

        {/* Personal-view filter row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">View:</span>
          <Link
            href={buildUrl({ assignee: null })}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              !assigneeId
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Everyone
          </Link>
          {members.map((m) => (
            <Link
              key={m.id}
              href={buildUrl({ assignee: m.id })}
              className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-xs font-medium ${
                assigneeId === m.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <MemberAvatar member={m} size={20} />
              {m.name.split(" ")[0]}
            </Link>
          ))}
        </div>
      </header>

      {/* Columns */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex h-full min-w-max gap-4">
          {grouped.map(({ status, items }) => (
            <div key={status} className="flex w-72 flex-col">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_META[status].color }}
                  />
                  <h2 className="text-sm font-semibold text-slate-700">
                    {STATUS_META[status].label}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                    {items.length}
                  </span>
                </div>
              </div>
              <div className="flex-1 space-y-2.5">
                {items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    clients={clients}
                    members={memberOptions}
                  />
                ))}
                {items.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400">
                    Nothing here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
