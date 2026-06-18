"use client";

import { useState } from "react";
import { createTask, updateTask, deleteTask } from "@/lib/actions";
import { STATUS_ORDER, STATUS_META, TYPE_META } from "@/lib/constants";
import { weekParam } from "@/lib/week";

type Option = { id: string; name: string };
type TaskTypeKey = keyof typeof TYPE_META;

export type EditableTask = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  status: string;
  clientId: string;
  assigneeId: string | null;
  reporterId: string | null;
  dueDate: Date | string | null;
  weekStart: Date | string | null;
  briefingUrl: string | null;
  figmaUrl: string | null;
  uploadUrl: string | null;
};

function dateValue(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function TaskDialog({
  clients,
  members,
  task,
  defaultClientId,
  defaultWeekStart,
  trigger,
}: {
  clients: Option[];
  members: Option[];
  task?: EditableTask;
  defaultClientId?: string;
  defaultWeekStart?: Date | string | null;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isEdit = !!task;

  async function handleSubmit(formData: FormData) {
    if (isEdit) await updateTask(formData);
    else await createTask(formData);
    setOpen(false);
  }

  const weekDefault = task
    ? dateValue(task.weekStart)
    : defaultWeekStart
      ? weekParam(new Date(defaultWeekStart))
      : "";

  return (
    <>
      <span onClick={() => setOpen(true)} className="contents">
        {trigger ?? (
          <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New Task
          </button>
        )}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 sm:p-8"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold">
                {isEdit ? "Edit Task" : "New Task"}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form action={handleSubmit} className="space-y-4 px-6 py-5">
              {isEdit && <input type="hidden" name="id" value={task.id} />}

              <Field label="Title">
                <input
                  name="title"
                  required
                  defaultValue={task?.title}
                  placeholder="e.g. Waterdrop — Instagram Story Set"
                  className={inputCls}
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Client">
                  <select
                    name="clientId"
                    required
                    defaultValue={task?.clientId ?? defaultClientId ?? ""}
                    className={inputCls}
                  >
                    <option value="" disabled>
                      Select client…
                    </option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Type">
                  <select
                    name="type"
                    defaultValue={task?.type ?? "DESIGN"}
                    className={inputCls}
                  >
                    {(Object.keys(TYPE_META) as TaskTypeKey[]).map((t) => (
                      <option key={t} value={t}>
                        {TYPE_META[t].label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Status">
                  <select
                    name="status"
                    defaultValue={task?.status ?? "TODO"}
                    className={inputCls}
                  >
                    {STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Calendar week (pick any day)">
                  <input
                    type="date"
                    name="weekStart"
                    defaultValue={weekDefault}
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Assignee (designer)">
                  <select
                    name="assigneeId"
                    defaultValue={task?.assigneeId ?? ""}
                    className={inputCls}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Report to">
                  <select
                    name="reporterId"
                    defaultValue={task?.reporterId ?? ""}
                    className={inputCls}
                  >
                    <option value="">—</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Due date">
                <input
                  type="date"
                  name="dueDate"
                  defaultValue={dateValue(task?.dueDate)}
                  className={inputCls}
                />
              </Field>

              <div className="grid grid-cols-3 gap-4">
                <Field label="Briefing link">
                  <input
                    name="briefingUrl"
                    type="url"
                    defaultValue={task?.briefingUrl ?? ""}
                    placeholder="https://…"
                    className={inputCls}
                  />
                </Field>
                <Field label="Figma link">
                  <input
                    name="figmaUrl"
                    type="url"
                    defaultValue={task?.figmaUrl ?? ""}
                    placeholder="https://figma.com/…"
                    className={inputCls}
                  />
                </Field>
                <Field label="Upload link">
                  <input
                    name="uploadUrl"
                    type="url"
                    defaultValue={task?.uploadUrl ?? ""}
                    placeholder="https://…"
                    className={inputCls}
                  />
                </Field>
              </div>

              <Field label="Description / notes">
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={task?.description ?? ""}
                  className={inputCls}
                />
              </Field>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <div>
                  {isEdit && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm("Delete this task?")) return;
                        const fd = new FormData();
                        fd.set("id", task.id);
                        await deleteTask(fd);
                        setOpen(false);
                      }}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    {isEdit ? "Save changes" : "Create task"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}
