import { TaskDialog } from "@/components/TaskDialog";
import { StatusSelect } from "@/components/StatusSelect";
import { MemberAvatar, DueDate, LinkChip } from "@/components/ui";
import type { TaskWithRelations } from "@/lib/types";

type Option = { id: string; name: string };

export function TaskCard({
  task,
  clients,
  members,
  showClient = true,
}: {
  task: TaskWithRelations;
  clients: Option[];
  members: Option[];
  showClient?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <TaskDialog
        clients={clients}
        members={members}
        task={task}
        trigger={
          <div className="cursor-pointer">
            {showClient && (
              <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: task.client.color }}
                />
                {task.client.name}
              </div>
            )}
            <p className="text-sm font-medium leading-snug text-slate-900">
              {task.title}
            </p>
            {(task.briefingUrl || task.figmaUrl || task.uploadUrl) && (
              <div className="mt-2 flex flex-wrap gap-1">
                <LinkChip href={task.briefingUrl} label="Brief" />
                <LinkChip href={task.figmaUrl} label="Figma" />
                <LinkChip href={task.uploadUrl} label="Upload" />
              </div>
            )}
          </div>
        }
      />

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
        <StatusSelect id={task.id} status={task.status} />
        <div className="flex items-center gap-2 text-xs">
          <DueDate date={task.dueDate} />
          <MemberAvatar member={task.assignee} />
        </div>
      </div>
    </div>
  );
}
