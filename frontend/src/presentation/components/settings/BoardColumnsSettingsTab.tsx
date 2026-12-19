"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Check,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { BoardColumnConfig } from "@/domain/board/board-column.entity";
import { DEFAULT_BOARD_COLUMNS_CONFIG } from "@/infrastructure/board/http-board-column.repository";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BoardColumnsSettingsTabProps {
  projectId: string;
  onLoadColumns: () => Promise<BoardColumnConfig[]>;
  onSaveColumns: (columns: BoardColumnConfig[]) => Promise<BoardColumnConfig[]>;
  onColumnsChanged?: (columns: BoardColumnConfig[]) => void;
}

const ACCENT_PRESETS = [
  { label: "Slate", value: "#6B778C" },
  { label: "Blue", value: "#0052CC" },
  { label: "Purple", value: "#6554C0" },
  { label: "Coral", value: "#FF7452" },
  { label: "Green", value: "#00875A" },
];

export function BoardColumnsSettingsTab({
  projectId,
  onLoadColumns,
  onSaveColumns,
  onColumnsChanged,
}: BoardColumnsSettingsTabProps) {
  const [columns, setColumns] = useState<BoardColumnConfig[]>(
    DEFAULT_BOARD_COLUMNS_CONFIG,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newColumnName, setNewColumnName] = useState("");
  const [newWipLimit, setNewWipLimit] = useState("");
  const [newAccent, setNewAccent] = useState("#0052CC");

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      setStatusMessage(null);
      try {
        const loaded = await onLoadColumns();
        if (!active) return;
        setColumns(
          loaded.length > 0
            ? [...loaded].sort((a, b) => a.order - b.order)
            : DEFAULT_BOARD_COLUMNS_CONFIG,
        );
      } catch {
        if (active) {
          setStatusMessage({
            type: "error",
            text: "Unable to load board columns. Try again.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [projectId, onLoadColumns]);

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newColumnName.trim();
    if (!raw) return;

    const upper = raw.toUpperCase();
    const parsedWip = newWipLimit.trim() ? Number(newWipLimit.trim()) : null;

    const created: BoardColumnConfig = {
      id: `col-${crypto.randomUUID().slice(0, 8)}`,
      key: upper,
      label: upper,
      wipLimit:
        parsedWip !== null && !Number.isNaN(parsedWip) && parsedWip > 0
          ? parsedWip
          : null,
      accentColor: newAccent,
      order: columns.length,
    };

    const next = [...columns, created];
    setColumns(next);
    setNewColumnName("");
    setNewWipLimit("");
    setStatusMessage(null);
  };

  const handleUpdateField = (id: string, patch: Partial<BoardColumnConfig>) => {
    setColumns((prev) =>
      prev.map((col) => (col.id === id ? { ...col, ...patch } : col)),
    );
    setStatusMessage(null);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= columns.length) return;

    const next = [...columns];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setColumns(next.map((c, i) => ({ ...c, order: i })));
    setStatusMessage(null);
  };

  const handleDelete = (id: string) => {
    if (columns.length <= 1) {
      setStatusMessage({
        type: "error",
        text: "Board must have at least one column.",
      });
      return;
    }
    setColumns((prev) =>
      prev.filter((c) => c.id !== id).map((c, i) => ({ ...c, order: i })),
    );
    setStatusMessage(null);
  };

  const handleResetDefault = () => {
    setColumns(DEFAULT_BOARD_COLUMNS_CONFIG);
    setStatusMessage(null);
  };

  const handleSaveToDb = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const saved = await onSaveColumns(columns);
      setColumns(saved);
      onColumnsChanged?.(saved);
      setStatusMessage({
        type: "success",
        text: "Board columns saved to database.",
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save to database.";
      setStatusMessage({
        type: "error",
        text: `${msg} (Saved locally as fallback)`,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Board columns
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Add, edit, reorder, or remove workflow columns (e.g.{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              TO DO
            </code>
            ,{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              CONCEPTING
            </code>
            ,{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              DESIGN
            </code>
            ) and persist to your database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefault}
            className="h-8 gap-1.5 rounded-[3px] border-slate-300 text-xs font-medium text-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset defaults
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={saving || loading}
            onClick={handleSaveToDb}
            className="h-8 gap-1.5 rounded-[3px] bg-[#0052CC] px-3.5 text-xs font-semibold text-white hover:bg-[#0747A6]"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save to DB"}
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={cn(
            "mt-4 flex items-center gap-2 rounded-[4px] border px-3.5 py-2.5 text-xs font-medium",
            statusMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800",
          )}
        >
          {statusMessage.type === "success" ? (
            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <form
        onSubmit={handleAddColumn}
        className="mt-5 grid grid-cols-1 gap-3 rounded-[6px] border border-slate-200 bg-[#FAFBFC] p-3.5 sm:grid-cols-12 sm:items-end"
      >
        <div className="space-y-1 sm:col-span-5">
          <label className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
            New column name
          </label>
          <Input
            value={newColumnName}
            onChange={(e) => setNewColumnName(e.target.value)}
            placeholder="e.g. TESTING or IN REVIEW"
            className="h-8 rounded-[3px] border-slate-300 bg-white text-xs uppercase"
          />
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
            WIP limit
          </label>
          <Input
            type="number"
            min={1}
            value={newWipLimit}
            onChange={(e) => setNewWipLimit(e.target.value)}
            placeholder="∞"
            className="h-8 rounded-[3px] border-slate-300 bg-white text-xs"
          />
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
            Color
          </label>
          <div className="flex h-8 items-center gap-1.5">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setNewAccent(preset.value)}
                aria-label={preset.label}
                style={{ backgroundColor: preset.value }}
                className={cn(
                  "h-5 w-5 rounded-full transition-transform",
                  newAccent === preset.value
                    ? "scale-110 ring-2 ring-slate-900 ring-offset-1"
                    : "opacity-75 hover:opacity-100",
                )}
              />
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <Button
            type="submit"
            size="sm"
            className="h-8 w-full gap-1 rounded-[3px] bg-[#0052CC] px-3 text-xs font-semibold text-white hover:bg-[#0747A6]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </form>

      <div className="mt-4 overflow-hidden rounded-[6px] border border-slate-200 bg-white shadow-2xs">
        <div className="grid grid-cols-12 border-b border-slate-200 bg-[#FAFBFC] px-4 py-2.5 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
          <span className="col-span-1">#</span>
          <span className="col-span-4">Column / Status</span>
          <span className="col-span-3">Color</span>
          <span className="col-span-2">WIP Limit</span>
          <span className="col-span-2 text-right">Actions</span>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-10 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80">
            {columns.map((col, idx) => (
              <div
                key={col.id}
                className="grid grid-cols-12 items-center gap-2 px-4 py-3 text-xs hover:bg-slate-50/70"
              >
                <span className="col-span-1 font-semibold text-slate-400">
                  {idx + 1}
                </span>

                <div className="col-span-4 flex items-center gap-2">
                  <span
                    style={{ backgroundColor: col.accentColor }}
                    className="h-3 w-3 shrink-0 rounded-[2px]"
                  />
                  <Input
                    value={col.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleUpdateField(col.id, {
                        label: val,
                        key: val.toUpperCase(),
                      });
                    }}
                    className="h-8 rounded-[3px] border-slate-300 font-semibold text-slate-800 uppercase"
                  />
                </div>

                <div className="col-span-3 flex items-center gap-1.5">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        handleUpdateField(col.id, {
                          accentColor: preset.value,
                        })
                      }
                      style={{ backgroundColor: preset.value }}
                      className={cn(
                        "h-4 w-4 rounded-full",
                        col.accentColor === preset.value &&
                          "ring-2 ring-slate-900 ring-offset-1",
                      )}
                    />
                  ))}
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min={1}
                    value={col.wipLimit ?? ""}
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      handleUpdateField(col.id, {
                        wipLimit: v ? Math.max(1, Number(v)) : null,
                      });
                    }}
                    placeholder="None"
                    className="h-8 w-20 rounded-[3px] border-slate-300 text-xs"
                  />
                </div>

                <div className="col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move column up"
                    className="rounded p-1 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === columns.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move column down"
                    className="rounded p-1 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(col.id)}
                    aria-label="Delete column"
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 rounded-[6px] border border-slate-200 bg-[#FAFBFC] p-4">
        <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
          Board column preview
        </p>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {columns.map((col) => (
            <div
              key={col.id}
              className="w-56 shrink-0 rounded-[6px] border border-slate-200 bg-[#F7F8F9] p-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-slate-700 uppercase">
                  {col.label || "UNTITLED"}
                </span>
                <Badge
                  variant="secondary"
                  className="rounded-[3px] bg-slate-200/80 px-1.5 py-0 text-[11px] text-slate-700"
                >
                  0{col.wipLimit ? ` / ${col.wipLimit}` : ""}
                </Badge>
              </div>
              <div className="mt-2.5 rounded-[4px] border border-dashed border-slate-300 bg-white/70 px-2.5 py-2 text-xs text-slate-500">
                + Create
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
