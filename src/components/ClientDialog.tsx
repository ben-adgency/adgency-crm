"use client";

import { useState } from "react";
import { createClient, updateClient } from "@/lib/actions";

const COLORS = [
  "#0ea5e9",
  "#06b6d4",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#22c55e",
  "#ef4444",
  "#64748b",
];

export function ClientDialog({
  client,
  trigger,
}: {
  client?: { id: string; name: string; color: string };
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isEdit = !!client;

  async function handleSubmit(formData: FormData) {
    if (isEdit) await updateClient(formData);
    else await createClient(formData);
    setOpen(false);
  }

  return (
    <>
      <span onClick={() => setOpen(true)} className="contents">
        {trigger ?? (
          <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New Client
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
                {isEdit ? "Edit Client" : "New Client"}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <form action={handleSubmit} className="space-y-4 px-6 py-5">
              {isEdit && <input type="hidden" name="id" value={client.id} />}
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">
                  Client name
                </span>
                <input
                  name="name"
                  required
                  defaultValue={client?.name}
                  placeholder="e.g. Waterdrop"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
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
                          client ? client.color === c : i === 0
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
                  {isEdit ? "Save" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
