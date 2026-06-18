import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { taskInclude } from "@/lib/types";
import type { TaskWithRelations } from "@/lib/types";
import { TaskDialog } from "@/components/TaskDialog";
import { ClientDialog } from "@/components/ClientDialog";
import { StatusSelect } from "@/components/StatusSelect";
import { MemberAvatar, DueDate, LinkChip } from "@/components/ui";
import { weekLabel } from "@/lib/week";

export default async function ClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [client, tasks, members, allClients] = await Promise.all([
    prisma.client.findUnique({ where: { id } }),
    prisma.task.findMany({
      where: { clientId: id, parentId: null },
      include: taskInclude,
      orderBy: [{ weekStart: "asc" }, { createdAt: "asc" }],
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

  if (!client) notFound();

  const memberOptions = members.map((m) => ({ id: m.id, name: m.name }));
  const rows = tasks as TaskWithRelations[];

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 place-items-center rounded-lg text-white"
            style={{ backgroundColor: client.color }}
          >
            📁
          </span>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {client.name}
            </h1>
            <p className="text-sm text-slate-500">
              {rows.length} {rows.length === 1 ? "task" : "tasks"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ClientDialog
            client={client}
            trigger={
              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                Edit folder
              </button>
            }
          />
          <TaskDialog
            clients={allClients}
            members={memberOptions}
            defaultClientId={client.id}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
          No tasks yet. Create the first task for {client.name}.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3 font-medium">Task</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Assignee</th>
                <th className="px-4 py-3 font-medium">Report to</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">Cal. week</th>
                <th className="px-4 py-3 font-medium">Links</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-4 py-3">
                    <TaskDialog
                      clients={allClients}
                      members={memberOptions}
                      task={task}
                      trigger={
                        <button className="text-left font-medium text-slate-900 hover:text-indigo-700">
                          {task.title}
                        </button>
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <StatusSelect id={task.id} status={task.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <MemberAvatar member={task.assignee} size={22} />
                      <span className="text-slate-600">
                        {task.assignee?.name ?? "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {task.reporter?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <DueDate date={task.dueDate} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {task.weekStart ? (
                      weekLabel(new Date(task.weekStart))
                    ) : (
                      <span className="text-slate-300">Unscheduled</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <LinkChip href={task.briefingUrl} label="Brief" />
                      <LinkChip href={task.figmaUrl} label="Figma" />
                      <LinkChip href={task.uploadUrl} label="Upload" />
                      {!task.briefingUrl &&
                        !task.figmaUrl &&
                        !task.uploadUrl && (
                          <span className="text-slate-300">—</span>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
