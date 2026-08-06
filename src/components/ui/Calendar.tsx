"use client";

import { useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Calendar({
  selected,
  onSelect,
  month,
  onMonthChange,
  highlightedDates = [],
  className,
}: {
  selected?: Date | null;
  onSelect?: (date: Date) => void;
  month?: Date;
  onMonthChange?: (date: Date) => void;
  highlightedDates?: Date[];
  className?: string;
}) {
  const [internalMonth, setInternalMonth] = useState(month ?? new Date());
  const activeMonth = month ?? internalMonth;

  function setMonth(next: Date) {
    onMonthChange?.(next);
    if (!month) setInternalMonth(next);
  }

  const start = startOfWeek(startOfMonth(activeMonth), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(activeMonth), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start, end });
  const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];

  return (
    <div className={cn("select-none", className)}>
      <div className="flex items-center justify-between pb-3">
        <button
          type="button"
          onClick={() => setMonth(subMonths(activeMonth, 1))}
          className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-ring"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-heading text-sm capitalize">{format(activeMonth, "MMMM yyyy", { locale: ptBR })}</p>
        <button
          type="button"
          onClick={() => setMonth(addMonths(activeMonth, 1))}
          className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-ring"
          aria-label="Próximo mês"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 pb-1">
        {weekdays.map((w, i) => (
          <div key={i} className="text-caption text-center font-medium">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = isSameMonth(day, activeMonth);
          const isSelected = selected && isSameDay(day, selected);
          const isMarked = highlightedDates.some((d) => isSameDay(d, day));
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect?.(day)}
              className={cn(
                "relative flex h-9 w-full cursor-pointer items-center justify-center rounded-md text-sm transition-colors focus-ring",
                inMonth ? "text-foreground" : "text-muted-foreground/40",
                isSelected
                  ? "bg-primary text-white font-semibold"
                  : isToday(day)
                  ? "bg-muted font-semibold"
                  : "hover:bg-muted"
              )}
            >
              {format(day, "d")}
              {isMarked && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
