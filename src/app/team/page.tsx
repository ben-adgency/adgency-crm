import { prisma } from "@/lib/prisma";
import { MemberDialog } from "@/components/MemberDialog";

export const dynamic = "force-dynamic";
import { MemberAvatar } from "@/components/ui";
import { ROLE_META } from "@/lib/constants";
import type { Role } from "@/generated/prisma/enums";

export default async function TeamPage() {
  const members = await prisma.member.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    include: { _count: { select: { assignedTasks: true } } },
  });

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Team</h1>
          <p className="text-sm text-slate-500">
            Strategists and designers who own and report on tasks.
          </p>
        </div>
        <MemberDialog />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-medium">Member</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Assigned tasks</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr
                key={m.id}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar member={m} size={28} />
                    <span className="font-medium text-slate-900">
                      {m.name}
                    </span>
                    {!m.active && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
                        inactive
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {ROLE_META[m.role as Role].label}
                </td>
                <td className="px-4 py-3 text-slate-600">{m.email ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">
                  {m._count.assignedTasks}
                </td>
                <td className="px-4 py-3 text-right">
                  <MemberDialog
                    member={m}
                    trigger={
                      <button className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100">
                        Edit
                      </button>
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
