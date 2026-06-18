"use client";

import { useState } from "react";
import { createMember, updateMember } from "@/lib/actions";
import { ROLE_META } from "@/lib/constants";

const COLORS = [
  "#6366f1",
  "#0ea5e9",
  "#f59e0b",
  "#ec4899",
  "#22c55e",
  "#ef4444",
  "#8b5cf6",
  "#0f172a",
];

type RoleKey = keyof typeof ROLE_META;

export function MemberDialog({
  member,
  trigger,
}: {
  member?: {
    id: string;
    name: string;
    email: string | null;
    role: string;
    color: string;
  };
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isEdit = !!member;

  async function handleSubmit(formData: FormData) {
    if (isEdit) await updateMember(formData);
    else await createMember(formData);
    setOpen(false);
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <>
      <span onClick={() => setOpen(true)} className="contents">
        {trigger ?? (
          <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + Add Member
          </button>
        )}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 p-4 sm:pt-24"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold">
                {isEdit ? "Edit Member" : "Add Member"}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <form action={handleSubmit} className="space-y-4 px-6 py-5">
              {isEdit && <input type="hidden" name="id" value={member.id} />}
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">
                  Name
                </span>
                <input
                  name="name"
                  required
                  defaultValue={member?.name}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">
                  Email
                </span>
                <input
                  name="email"
                  type="email"
                  defaultValue={member?.email ?? ""}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">
                  Role
                </span>
                <select
                  name="role"
                  defaultValue={member?.role ?? "DESIGNER"}
                  className={inputCls}
                >
                  {(Object.keys(ROLE_META) as RoleKey[]).map((r) => (
                    <option key={r} value={r}>
                      {ROLE_META[r].label}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-500">
                  Color
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c, i) => (
                    <label key={c} className="cursor-pointer">
                      <input
                        type="radio"
                        name="color"
                        value={c}
                        defaultChecked={
                          member ? member.color === c : i === 0
                        }
                        className="peer sr-only"
                      />
                      <span
                        className="block h-7 w-7 rounded-full ring-2 ring-transparent peer-checked:ring-slate-900"
                        style={{ backgroundColor: c }}
                      />
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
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
                  {isEdit ? "Save" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
