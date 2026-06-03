"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = [
  "00",
  "05",
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
];

interface Props {
  value: string; // "HH:MM" or ""
  onChange: (v: string) => void;
}

export function TimePicker({ value, onChange }: Props) {
  const parts = value.split(":");
  const h = parts[0] ?? "";
  const m = parts[1] ?? "";

  // Snap minute to nearest 5-min interval in the list
  const snappedM = MINUTES.includes(m) ? m : "";

  function handleHour(newH: string | null) {
    if (!newH) return;
    onChange(`${newH}:${snappedM || "00"}`);
  }

  function handleMinute(newM: string | null) {
    if (!newM) return;
    onChange(`${h || "00"}:${newM}`);
  }

  return (
    <div className="flex items-center gap-1.5">
      <Select value={h || undefined} onValueChange={handleHour}>
        <SelectTrigger className="w-[68px] h-9 text-sm">
          <SelectValue placeholder="ชม." />
        </SelectTrigger>
        <SelectContent className="max-h-48 overflow-y-auto">
          {HOURS.map((hr) => (
            <SelectItem key={hr} value={hr}>
              {hr}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <span className="text-muted-foreground font-semibold select-none">:</span>

      <Select value={snappedM || undefined} onValueChange={handleMinute}>
        <SelectTrigger className="w-[68px] h-9 text-sm">
          <SelectValue placeholder="นาที" />
        </SelectTrigger>
        <SelectContent>
          {MINUTES.map((mn) => (
            <SelectItem key={mn} value={mn}>
              {mn}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
