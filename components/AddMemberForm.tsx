"use client";

import { useState } from "react";
import { Member, SKILL_LEVELS, SkillLevel } from "@/lib/badminton";
import { Input } from "@/components/ui/input";
import { TimePicker } from "@/components/ui/time-picker";

interface Props {
  onAdd: (member: Omit<Member, "id">) => void;
  onCancel: () => void;
}

export default function AddMemberForm({ onAdd, onCancel }: Props) {
  const [name,       setName]       = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("C");
  const [startTime,  setStartTime]  = useState("");
  const [endTime,    setEndTime]    = useState("");

  function handleSubmit() {
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      skillLevel,
      startTime: startTime || undefined,
      endTime:   endTime   || undefined,
    });
    setName("");
    setSkillLevel("C");
    setStartTime("");
    setEndTime("");
  }

  return (
    <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-4">
      <p className="text-sm font-semibold text-gray-900">เพิ่มสมาชิกใหม่</p>

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">ชื่อ</label>
        <Input
          placeholder="ชื่อสมาชิก"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          autoFocus
        />
      </div>

      {/* Skill level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">ระดับฝีมือ</label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SKILL_LEVELS) as SkillLevel[]).map((key) => {
            const { label, description, bg, text } = SKILL_LEVELS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSkillLevel(key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${bg} ${text} ${
                  skillLevel === key
                    ? "border-current"
                    : "border-transparent opacity-50 hover:opacity-75"
                }`}
              >
                {label} · {description}
              </button>
            );
          })}
        </div>
      </div>

      {/* Play time */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">เวลาที่ตี</label>
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <span className="text-xs text-gray-400 mb-1 block">เริ่ม</span>
            <TimePicker value={startTime} onChange={setStartTime} />
          </div>
          <div>
            <span className="text-xs text-gray-400 mb-1 block">สิ้นสุด</span>
            <TimePicker value={endTime} onChange={setEndTime} />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          เพิ่ม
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
