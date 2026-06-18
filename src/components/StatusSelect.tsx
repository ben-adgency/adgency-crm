"use client";

import { useTransition } from "react";
import { setTaskStatus } from "@/lib/actions";
import { STATUS_ORDER, STATUS_META } from "@/lib/constants";
import type { TaskStatus } from "@/generated/prisma/enums";

export function StatusSelect({
  id,
  status,
}: {
  id: string;
  status: TaskStatus;
}) {
  const [pending, startTransition] = useTransition();
  const meta = STATUS_META[status];

  return (
    <select
      value={status}
      disabled={pending}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        const next = e.target.value as TaskStatus;
        startTransition(() => setTaskStatus(id, next));
      }}
      className="cursor-pointer rounded-md border-0 px-1.5 py-0.5 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-200"
      style={{ backgroundColor: meta.color + "1a", color: meta.color }}
    >
      {STATUS_ORDER.map((s) => (
        <option key={s} value={s} style={{ color: "#0f172a" }}>
          {STATUS_META[s].label}
        </option>
      ))}
    </select>
  );
}
