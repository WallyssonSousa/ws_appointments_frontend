"use client";

import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function buildSlots(stepMinutes: number, min: string, max: string): string[] {
  const [minH, minM] = min.split(":").map(Number);
  const [maxH, maxM] = max.split(":").map(Number);
  const slots: string[] = [];
  let cursor = minH * 60 + minM;
  const limit = maxH * 60 + maxM;
  while (cursor <= limit) {
    const h = Math.floor(cursor / 60)
      .toString()
      .padStart(2, "0");
    const m = (cursor % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    cursor += stepMinutes;
  }
  return slots;
}

export function TimePicker({
  value,
  onChange,
  label,
  step = 15,
  min = "06:00",
  max = "22:00",
  className,
  placeholder = "Selecionar horário",
}: {
  value?: string | null;
  onChange: (time: string) => void;
  label?: string;
  step?: number;
  min?: string;
  max?: string;
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const slots = useMemo(() => buildSlots(step, min, max), [step, min, max]);

  return (
    <div className={cn("relative", className)}>
      {label && <label className="text-label mb-1.5 block">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm text-left focus-ring hover:border-border-strong"
      >
        <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className={cn(!value && "text-muted-foreground")}>{value || placeholder}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-2 max-h-56 w-full overflow-y-auto rounded-lg border border-border bg-surface-elevated p-1 shadow-lg scale-in">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  onChange(slot);
                  setOpen(false);
                }}
                className={cn(
                  "block w-full cursor-pointer rounded-md px-3 py-1.5 text-left text-sm hover:bg-muted focus-ring",
                  value === slot && "bg-primary/10 text-primary font-medium"
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
