import { STATUS_META } from "@/lib/constants";
import type { TaskStatus } from "@/generated/prisma/enums";

export function MemberAvatar({
  member,
  size = 24,
}: {
  member: { name: string; color: string } | null | undefined;
  size?: number;
}) {
  if (!member) {
    return (
      <span
        className="grid place-items-center rounded-full bg-slate-100 text-slate-400 ring-1 ring-slate-200"
        style={{ width: size, height: size, fontSize: size * 0.45 }}
        title="Unassigned"
      >
        ?
      </span>
    );
  }
  const initials = member.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      className="grid place-items-center rounded-full text-white font-medium"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        backgroundColor: member.color,
      }}
      title={member.name}
    >
      {initials}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: meta.color + "1a", color: meta.color }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  );
}

export function DueDate({ date }: { date: Date | null }) {
  if (!date) return <span className="text-slate-300">—</span>;
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue = d < today;
  return (
    <span className={overdue ? "text-red-600 font-medium" : "text-slate-600"}>
      {d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })}
    </span>
  );
}

export function LinkChip({
  href,
  label,
}: {
  href: string | null;
  label: string;
}) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
    >
      🔗 {label}
    </a>
  );
}
