"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuItem {
  value: string;
  label: string;
  onSelect?: () => void;
}

interface MenuProps {
  label: string;
  current: string;
  items: MenuItem[];
}

export function Menu({ label, current, items }: MenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted"
      >
        <span>{label}:</span>
        <span className="font-semibold">{current}</span>
        <ChevronDownIcon className="size-4 text-slate-500" />
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border bg-popover shadow-lg">
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                item.onSelect?.();
                setOpen(false);
              }}
              className={cn(
                "w-full px-4 py-2 text-left text-sm text-foreground transition hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
