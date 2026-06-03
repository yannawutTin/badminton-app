"use client";

import { useState } from "react";
import { Member, SKILL_LEVELS, SkillLevel } from "@/lib/badminton";
import MemberCard from "./MemberCard";
import AddMemberForm from "./AddMemberForm";

interface Props {
  members: Member[];
  onAdd: (member: Omit<Member, "id">) => void;
  onRemove: (id: string) => void;
}

type Filter = SkillLevel | "all";

export default function MembersTab({ members, onAdd, onRemove }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  function handleAdd(member: Omit<Member, "id">) {
    onAdd(member);
    setShowAdd(false);
  }

  const skillKeys = Object.keys(SKILL_LEVELS) as SkillLevel[];

  const countBySkill = skillKeys.reduce(
    (acc, key) => ({ ...acc, [key]: members.filter((m) => m.skillLevel === key).length }),
    {} as Record<SkillLevel, number>
  );

  const displayed =
    filter === "all" ? members : members.filter((m) => m.skillLevel === filter);

  return (
    <>
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          สมาชิก ({members.length} คน)
        </h2>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          {showAdd ? "ยกเลิก" : "+ เพิ่มสมาชิก"}
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <AddMemberForm onAdd={handleAdd} onCancel={() => setShowAdd(false)} />
      )}

      {/* Skill-level filter — only show levels that have at least one member */}
      {members.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={filter === "all"}
            onClick={() => setFilter("all")}
            bg="bg-gray-100"
            text="text-gray-600"
          >
            ทั้งหมด ({members.length})
          </FilterChip>

          {skillKeys.map((key) => {
            if (countBySkill[key] === 0) return null;
            const { label, description, bg, text } = SKILL_LEVELS[key];
            return (
              <FilterChip
                key={key}
                active={filter === key}
                onClick={() => setFilter(key)}
                bg={bg}
                text={text}
              >
                {label} · {description} ({countBySkill[key]})
              </FilterChip>
            );
          })}
        </div>
      )}

      {/* Member list */}
      {displayed.length === 0 ? (
        <div className="text-center py-12 text-gray-400 space-y-2">
          <p className="text-sm">ยังไม่มีสมาชิก</p>
          {!showAdd && (
            <button
              onClick={() => setShowAdd(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              + เพิ่มสมาชิกคนแรก
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayed.map((member) => (
            <MemberCard key={member.id} member={member} onRemove={onRemove} />
          ))}
        </div>
      )}
    </>
  );
}

function FilterChip({
  children,
  active,
  onClick,
  bg,
  text,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  bg: string;
  text: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${bg} ${text} ${
        active ? "border-current" : "border-transparent opacity-50 hover:opacity-80"
      }`}
    >
      {children}
    </button>
  );
}
