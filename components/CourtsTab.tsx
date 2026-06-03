"use client";

import { useState } from "react";
import { Court, SKILL_LEVELS, SkillLevel } from "@/lib/badminton";
import CourtCard from "./CourtCard";
import AddCourtForm from "./AddCourtForm";

interface Props {
  courts: Court[];
  onAdd: (court: Omit<Court, "id">) => void;
  onRemove: (id: string) => void;
}

export default function CourtsTab({ courts, onAdd, onRemove }: Props) {
  const [showAdd, setShowAdd] = useState(false);

  function handleAdd(court: Omit<Court, "id">) {
    onAdd(court);
    setShowAdd(false);
  }

  return (
    <>
      <section>
        <div className="flex items-center justify-between mb-3">
          <SectionTitle>สนาม ({courts.length})</SectionTitle>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {showAdd ? "ยกเลิก" : "+ เพิ่มสนาม"}
          </button>
        </div>

        {showAdd && (
          <div className="mb-4">
            <AddCourtForm
              onAdd={handleAdd}
              onCancel={() => setShowAdd(false)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-1 gap-3">
          {courts.map((court) => (
            <CourtCard key={court.id} court={court} onRemove={onRemove} />
          ))}
        </div>
      </section>
    </>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
      {children}
    </h2>
  );
}
