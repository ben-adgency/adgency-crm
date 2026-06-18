import type { TaskStatus, TaskType } from "@/generated/prisma/enums";

export type MemberLite = {
  id: string;
  name: string;
  color: string;
};

export type TaskWithRelations = {
  id: string;
  title: string;
  description: string | null;
  type: TaskType;
  status: TaskStatus;
  clientId: string;
  client: { id: string; name: string; color: string };
  assigneeId: string | null;
  assignee: MemberLite | null;
  reporterId: string | null;
  reporter: MemberLite | null;
  dueDate: Date | null;
  weekStart: Date | null;
  briefingUrl: string | null;
  figmaUrl: string | null;
  uploadUrl: string | null;
  _count?: { subtasks: number };
};

export const taskInclude = {
  client: { select: { id: true, name: true, color: true } },
  assignee: { select: { id: true, name: true, color: true } },
  reporter: { select: { id: true, name: true, color: true } },
  _count: { select: { subtasks: true } },
} as const;
