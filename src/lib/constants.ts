import type { TaskStatus, TaskType, Role } from "@/generated/prisma/enums";

export const STATUS_ORDER: TaskStatus[] = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
];

export const STATUS_META: Record<
  TaskStatus,
  { label: string; color: string; dot: string }
> = {
  BACKLOG: { label: "Backlog", color: "#64748b", dot: "bg-slate-400" },
  TODO: { label: "To Do", color: "#3b82f6", dot: "bg-blue-500" },
  IN_PROGRESS: { label: "In Progress", color: "#f59e0b", dot: "bg-amber-500" },
  IN_REVIEW: { label: "In Review", color: "#a855f7", dot: "bg-purple-500" },
  DONE: { label: "Done", color: "#22c55e", dot: "bg-green-500" },
};

export const TYPE_META: Record<TaskType, { label: string }> = {
  DESIGN: { label: "Design" },
  COPY: { label: "Copy" },
  VIDEO: { label: "Video" },
  OTHER: { label: "Other" },
};

export const ROLE_META: Record<Role, { label: string }> = {
  ADMIN: { label: "Admin" },
  STRATEGIST: { label: "Strategist" },
  DESIGNER: { label: "Designer" },
};
