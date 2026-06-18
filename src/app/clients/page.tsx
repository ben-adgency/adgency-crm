import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ClientDialog } from "@/components/ClientDialog";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    where: { archived: false },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { tasks: true } },
    },
  });

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Client Folders
          </h1>
          <p className="text-sm text-slate-500">
            Where creative strategists set up upcoming tasks.
          </p>
        </div>
        <ClientDialog />
      </div>

      {clients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
          No clients yet. Create your first client folder to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <Link
              key={c.id}
              href={`/clients/${c.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span
                  className="grid h-10 w-10 place-items-center rounded-lg text-white"
                  style={{ backgroundColor: c.color }}
                >
                  📁
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900 group-hover:text-indigo-700">
                    {c.name}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {c._count.tasks}{" "}
                    {c._count.tasks === 1 ? "task" : "tasks"}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
