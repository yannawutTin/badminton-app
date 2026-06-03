"use client";

/*remark for me
- วิธีการจับคู่:
- ผู้เล่นที่ถูกล็อคจะถูกจับคู่กับคนอื่นแบบสุ่ม
- ผู้เล่นที่ไม่ถูกล็อคจะถูกจับคู่กับคนอื่นแบบสุ่ม แต่จะพยายามหลีกเลี่ยงการจับคู่ซ้ำกับคนเดิมจากรอบก่อนหน้า



*/

import { useMemo, useState } from "react";
import {
  Court,
  Member,
  CourtAssignment,
  PairingRound,
  SKILL_LEVELS,
  SLOTS_PER_COURT,
  SkillLevel,
} from "@/lib/badminton";
import { emptyAssignments, randomPair } from "@/lib/pairing";
import PairingCourtCard from "./PairingCourtCard";

interface Props {
  courts: Court[];
  members: Member[];
  assignments: CourtAssignment[];
  history: PairingRound[];
  onAssignmentsChange: (a: CourtAssignment[]) => void;
  onHistoryChange: (h: PairingRound[]) => void;
}

type PickingFor = { courtId: string; slotIndex: number } | null;

export default function PairingTab({
  courts,
  members,
  assignments,
  history,
  onAssignmentsChange,
  onHistoryChange,
}: Props) {
  const [pickingFor, setPickingFor] = useState<PickingFor>(null);

  // Ensure every court has an assignment entry
  const effective: CourtAssignment[] = courts.map(
    (c) =>
      assignments.find((a) => a.courtId === c.id) ?? {
        courtId: c.id,
        slots: Array.from({ length: SLOTS_PER_COURT }, () => ({
          memberId: null,
          locked: false,
        })),
      },
  );

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  // IDs of members already assigned to any court
  const assignedIds = useMemo(
    () =>
      new Set(
        effective.flatMap((a) =>
          a.slots
            .map((s) => s.memberId)
            .filter((id): id is string => id !== null),
        ),
      ),
    [effective],
  );

  const unassigned = members.filter((m) => !assignedIds.has(m.id));

  // ─── Helpers ──────────────────────────────────────────────────────────────

  function updateAssignment(courtId: string, slots: CourtAssignment["slots"]) {
    onAssignmentsChange(
      effective.map((a) => (a.courtId === courtId ? { ...a, slots } : a)),
    );
  }

  function handlePickSlot(courtId: string, slotIndex: number) {
    setPickingFor({ courtId, slotIndex });
  }

  function handleAssignMember(memberId: string) {
    if (!pickingFor) return;
    const { courtId, slotIndex } = pickingFor;
    const a = effective.find((x) => x.courtId === courtId)!;
    const newSlots = a.slots.map((s, i) =>
      i === slotIndex ? { memberId, locked: false } : s,
    );
    updateAssignment(courtId, newSlots);
    setPickingFor(null);
  }

  function handleToggleLock(courtId: string, slotIndex: number) {
    const a = effective.find((x) => x.courtId === courtId)!;
    const newSlots = a.slots.map((s, i) =>
      i === slotIndex ? { ...s, locked: !s.locked } : s,
    );
    updateAssignment(courtId, newSlots);
  }

  function handleRemoveSlot(courtId: string, slotIndex: number) {
    const a = effective.find((x) => x.courtId === courtId)!;
    const newSlots = a.slots.map((s, i) =>
      i === slotIndex ? { memberId: null, locked: false } : s,
    );
    updateAssignment(courtId, newSlots);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  function handleRandomPair() {
    const next = randomPair(courts, members, effective, history);
    onAssignmentsChange(next);
  }

  function handleEndRound() {
    // Save current assignments to history
    const round: PairingRound = {
      id: Date.now().toString(),
      assignments: effective,
    };
    onHistoryChange([...history, round]);

    // Clear non-locked slots
    onAssignmentsChange(
      effective.map((a) => ({
        ...a,
        slots: a.slots.map((s) =>
          s.locked ? s : { memberId: null, locked: false },
        ),
      })),
    );
  }

  function handleClearUnlocked() {
    onAssignmentsChange(
      effective.map((a) => ({
        ...a,
        slots: a.slots.map((s) =>
          s.locked ? s : { memberId: null, locked: false },
        ),
      })),
    );
  }

  function handleClearAll() {
    onAssignmentsChange(emptyAssignments(courts));
  }

  const round = history.length + 1;
  const hasAnyAssigned = effective.some((a) =>
    a.slots.some((s) => s.memberId !== null),
  );
  const hasAnyUnlocked = effective.some((a) =>
    a.slots.some((s) => s.memberId !== null && !s.locked),
  );

  // Members available for the picker
  const pickableMembers = members.filter((m) => !assignedIds.has(m.id));

  const pickingCourtName = pickingFor
    ? courts.find((c) => c.id === pickingFor.courtId)?.name
    : null;

  if (courts.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-12">
        ยังไม่มีสนาม — เพิ่มสนามในแท็บ &quot;สนาม&quot; ก่อน
      </p>
    );
  }

  if (members.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-12">
        ยังไม่มีสมาชิก — เพิ่มสมาชิกในแท็บ &quot;สมาชิก&quot; ก่อน
      </p>
    );
  }

  return (
    <>
      {/* ── Action bar ───────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-auto">
          รอบที่ {round}
        </span>

        {hasAnyUnlocked && (
          <button
            onClick={handleClearUnlocked}
            className="px-3 py-1.5 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            ล้างที่ไม่ล็อค
          </button>
        )}
        {hasAnyAssigned && (
          <button
            onClick={handleClearAll}
            className="px-3 py-1.5 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            ล้างทั้งหมด
          </button>
        )}
        <button
          onClick={handleRandomPair}
          className="px-4 py-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
        >
          สุ่มจับคู่
        </button>
        {hasAnyAssigned && (
          <button
            onClick={handleEndRound}
            className="px-4 py-1.5 text-sm text-white bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
          >
            จบรอบ
          </button>
        )}
      </div>

      {/* ── Unassigned members ───────────────────────────────────────────── */}
      {unassigned.length > 0 && (
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
            รอจัดสรร ({unassigned.length} คน)
          </p>
          <div className="flex flex-wrap gap-2">
            {unassigned.map((m) => {
              const skill = SKILL_LEVELS[m.skillLevel as SkillLevel];
              return (
                <span
                  key={m.id}
                  className={`${skill.bg} ${skill.text} px-2.5 py-1 rounded-lg text-xs font-semibold`}
                >
                  {skill.label} · {m.name}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Court cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {courts.map((court) => {
          const assignment = effective.find((a) => a.courtId === court.id)!;
          return (
            <PairingCourtCard
              key={court.id}
              court={court}
              assignment={assignment}
              memberMap={memberMap}
              onPickSlot={(i) => handlePickSlot(court.id, i)}
              onToggleLock={(i) => handleToggleLock(court.id, i)}
              onRemoveSlot={(i) => handleRemoveSlot(court.id, i)}
            />
          );
        })}
      </div>

      {/* ── History badge ─────────────────────────────────────────────────── */}
      {history.length > 0 && (
        <p className="text-xs text-gray-400 text-center">
          บันทึกแล้ว {history.length} รอบ ·{" "}
          {
            new Set(
              history.flatMap((r) =>
                r.assignments.flatMap((a) =>
                  a.slots
                    .map((s) => s.memberId)
                    .filter((id): id is string => id !== null),
                ),
              ),
            ).size
          }{" "}
          คู่ที่เล่นไปแล้ว
        </p>
      )}

      {/* ── Member picker sheet ──────────────────────────────────────────── */}
      {pickingFor && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => setPickingFor(null)}
          />

          {/* Bottom sheet */}
          <div className="fixed bottom-0 inset-x-0 z-50 bg-white rounded-t-2xl shadow-xl max-h-[60vh] flex flex-col">
            <div className="flex items-center px-5 pt-4 pb-3 border-b border-gray-100">
              <p className="flex-1 text-sm font-semibold text-gray-900">
                เลือกสมาชิก
                {pickingCourtName && (
                  <span className="font-normal text-gray-500">
                    {" "}
                    — {pickingCourtName}
                  </span>
                )}
              </p>
              <button
                onClick={() => setPickingFor(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none w-8 h-8 flex items-center justify-center"
              >
                ×
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-4 space-y-2">
              {pickableMembers.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">
                  สมาชิกทุกคนถูกจัดสรรแล้ว
                </p>
              ) : (
                pickableMembers.map((m) => {
                  const skill = SKILL_LEVELS[m.skillLevel as SkillLevel];
                  return (
                    <button
                      key={m.id}
                      onClick={() => handleAssignMember(m.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                    >
                      <span
                        className={`${skill.bg} ${skill.text} w-9 h-9 rounded-lg text-sm font-black flex items-center justify-center shrink-0`}
                      >
                        {skill.label}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {m.name}
                        </p>
                        <p className={`text-xs ${skill.text}`}>
                          {skill.description}
                          {m.startTime && m.endTime && (
                            <span className="text-gray-400">
                              {" "}
                              · {m.startTime}–{m.endTime}
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
