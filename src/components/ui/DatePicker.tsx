"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "./Calendar";

// Lightweight popover-free implementation using a details-like toggle,
// to avoid pulling in @radix-ui/react-popover as an extra dependency.
export function DatePicker({
  value,
  onChange,
  label,
  placeholder = "Selecionar data",
  className,
}: {
  value?: Date | null;
  onChange: (date: Date) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative", className)}>
      {label && <label className="text-label mb-1.5 block">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm text-left focus-ring hover:border-border-strong"
      >
        <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className={cn(!value && "text-muted-foreground")}>
          {value ? format(value, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : placeholder}
        </span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-2 rounded-lg border border-border bg-surface-elevated p-3 shadow-lg scale-in">
            <Calendar
              selected={value}
              onSelect={(date) => {
                onChange(date);
                setOpen(false);
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
