"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export function DrawerContent({
  className,
  children,
  title,
  description,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { title: string; description?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/30 fade-in backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 bg-surface-elevated border-border shadow-xl overflow-y-auto",
          "inset-x-0 bottom-0 rounded-t-xl max-h-[90vh] slide-in-right",
          "sm:inset-y-0 sm:right-0 sm:left-auto sm:bottom-auto sm:w-full sm:max-w-md sm:rounded-t-none sm:border-l sm:max-h-none",
          className
        )}
        {...props}
      >
        <div className="sticky top-0 bg-surface-elevated flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <DialogPrimitive.Title className="text-heading text-[1.1rem]">{title}</DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="text-caption mt-1">{description}</DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close className="mt-1 shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-ring">
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </div>
        <div className="px-6 py-5">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
