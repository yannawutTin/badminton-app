"use client";

import { useState } from "react";
import { Court, CourtType } from "@/lib/badminton";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";

interface Props {
  onAdd: (court: Omit<Court, "id">) => void;
  onCancel: () => void;
}

export default function AddCourtForm({ onAdd, onCancel }: Props) {
  const [form, setForm] = useState<Omit<Court, "id">>({
    name: "",
    type: "standard",
    pricePerHour: 60,
  });

  function handleSubmit() {
    if (!form.name.trim()) return;
    onAdd(form);
    setForm({ name: "", type: "standard", pricePerHour: 60 });
  }

  return (
    <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
      <p className="text-sm font-semibold text-gray-900">เพิ่มสนามใหม่</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            ชื่อสนาม
          </label>
          <Input
            placeholder="ชื่อสนาม"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            ราคา / ชั่วโมง (บาท)
          </label>
          <NumberInput
            value={form.pricePerHour}
            onChange={(v) => setForm((p) => ({ ...p, pricePerHour: v }))}
            step={10}
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          บันทึก
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
        >
          ยกเลิก
        </button>
      </div>
    </div>
  );
}
