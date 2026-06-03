"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  step?: number;
  className?: string;
}

export function NumberInput({
  value,
  onChange,
  max,
  step = 1,
  className,
}: Props) {
  function clamp(n: number) {
    return n;
  }

  return (
    <div className={cn("flex items-center", className)}>
      <button
        type="button"
        onClick={() => onChange(clamp(value - step))}
        disabled={value <= 0}
        className="h-9 w-9 shrink-0 rounded-l-md border border-r-0 border-input bg-white text-xl leading-none text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-30 flex items-center justify-center transition-colors"
      >
        −
      </button>
      <Input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value === "" ? 0 : clamp(Number(e.target.value)));
        }}
        className="h-9 w-14 rounded-none border-x-0 text-center text-sm bg-white"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + step))}
        disabled={max !== undefined && value >= max}
        className="h-9 w-9 shrink-0 rounded-r-md border border-l-0 border-input bg-white text-xl leading-none text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-30 flex items-center justify-center transition-colors"
      >
        +
      </button>
    </div>
  );
}
