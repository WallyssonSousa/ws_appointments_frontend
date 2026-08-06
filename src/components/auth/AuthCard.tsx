import Link from "next/link";
import { CalendarClock } from "lucide-react";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grain relative flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 -rotate-3 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <CalendarClock className="h-4.5 w-4.5" />
          </div>
          <span className="text-heading text-[1.05rem]">Agenda_WS</span>
        </Link>
        <div className="paper-tag rounded-lg border border-border bg-surface p-6">
          <h1 className="text-heading text-[1.3rem]">{title}</h1>
          {subtitle && <p className="text-caption mt-1.5">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-5 text-center">{footer}</div>}
      </div>
    </div>
  );
}
