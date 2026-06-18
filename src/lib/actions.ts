"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { startOfWeek } from "@/lib/week";
import type { TaskStatus, TaskType, Role } from "@/generated/prisma/enums";

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

function optStr(v: FormDataEntryValue | null): string | null {
  const s = str(v);
  return s.length ? s : null;
}

function optDate(v: FormDataEntryValue | null): Date | null {
  const s = str(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A date input value (any day) snapped to that week's Monday, or null. */
function optWeek(v: FormDataEntryValue | null): Date | null {
  const d = optDate(v);
  return d ? startOfWeek(d) : null;
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

// ---------- Tasks ----------

export async function createTask(formData: FormData) {
  const title = str(formData.get("title"));
  const clientId = str(formData.get("clientId"));
  if (!title || !clientId) return;

  await prisma.task.create({
    data: {
      title,
      clientId,
      description: optStr(formData.get("description")),
      type: (optStr(formData.get("type")) as TaskType) ?? "DESIGN",
      status: (optStr(formData.get("status")) as TaskStatus) ?? "TODO",
      assigneeId: optStr(formData.get("assigneeId")),
      reporterId: optStr(formData.get("reporterId")),
      dueDate: optDate(formData.get("dueDate")),
      weekStart: optWeek(formData.get("weekStart")),
      briefingUrl: optStr(formData.get("briefingUrl")),
      figmaUrl: optStr(formData.get("figmaUrl")),
      uploadUrl: optStr(formData.get("uploadUrl")),
      parentId: optStr(formData.get("parentId")),
    },
  });
  revalidateAll();
}

export async function updateTask(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;

  await prisma.task.update({
    where: { id },
    data: {
      title: str(formData.get("title")),
      description: optStr(formData.get("description")),
      type: (optStr(formData.get("type")) as TaskType) ?? "DESIGN",
      status: (optStr(formData.get("status")) as TaskStatus) ?? "TODO",
      assigneeId: optStr(formData.get("assigneeId")),
      reporterId: optStr(formData.get("reporterId")),
      dueDate: optDate(formData.get("dueDate")),
      weekStart: optWeek(formData.get("weekStart")),
      briefingUrl: optStr(formData.get("briefingUrl")),
      figmaUrl: optStr(formData.get("figmaUrl")),
      uploadUrl: optStr(formData.get("uploadUrl")),
    },
  });
  revalidateAll();
}

export async function setTaskStatus(id: string, status: TaskStatus) {
  await prisma.task.update({ where: { id }, data: { status } });
  revalidateAll();
}

export async function deleteTask(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;
  await prisma.task.delete({ where: { id } });
  revalidateAll();
}

// ---------- Clients ----------

export async function createClient(formData: FormData) {
  const name = str(formData.get("name"));
  if (!name) return;
  await prisma.client.create({
    data: { name, color: optStr(formData.get("color")) ?? "#0ea5e9" },
  });
  revalidateAll();
}

export async function updateClient(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;
  await prisma.client.update({
    where: { id },
    data: {
      name: str(formData.get("name")),
      color: optStr(formData.get("color")) ?? "#0ea5e9",
      archived: formData.get("archived") === "on",
    },
  });
  revalidateAll();
}

export async function deleteClient(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;
  await prisma.client.delete({ where: { id } });
  revalidateAll();
}

// ---------- Members ----------

export async function createMember(formData: FormData) {
  const name = str(formData.get("name"));
  if (!name) return;
  await prisma.member.create({
    data: {
      name,
      email: optStr(formData.get("email")),
      role: (optStr(formData.get("role")) as Role) ?? "DESIGNER",
      color: optStr(formData.get("color")) ?? "#6366f1",
    },
  });
  revalidateAll();
}

export async function updateMember(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;
  await prisma.member.update({
    where: { id },
    data: {
      name: str(formData.get("name")),
      email: optStr(formData.get("email")),
      role: (optStr(formData.get("role")) as Role) ?? "DESIGNER",
      color: optStr(formData.get("color")) ?? "#6366f1",
      active: formData.get("active") !== "off",
    },
  });
  revalidateAll();
}

export async function deleteMember(formData: FormData) {
  const id = str(formData.get("id"));
  if (!id) return;
  await prisma.member.delete({ where: { id } });
  revalidateAll();
}
