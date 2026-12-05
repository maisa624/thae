"use client";

import { tr } from "@/lib/i18n";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/** A dialog holding a form. It closes only when onSubmit resolves to true. */
export function FormDialog({
  trigger, title, description, submitLabel, onSubmit, children, destructive,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  submitLabel: string;
  onSubmit: (data: FormData) => Promise<boolean>;
  children?: ReactNode;
  destructive?: boolean;
}) {
  const [open, setOpen] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await onSubmit(new FormData(event.currentTarget))) setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {children}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{tr("Close")}</Button>
            <Button type="submit" variant={destructive ? "destructive" : "default"}>{submitLabel}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const text = (data: FormData, key: string) => String(data.get(key) ?? "");
