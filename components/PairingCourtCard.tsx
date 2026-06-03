import { Court, CourtAssignment, Member, SKILL_LEVELS, COURT_TYPES } from "@/lib/badminton";

interface Props {
  court: Court;
  assignment: CourtAssignment;
  memberMap: Map<string, Member>;
  onPickSlot: (slotIndex: number) => void;
  onToggleLock: (slotIndex: number) => void;
  onRemoveSlot: (slotIndex: number) => void;
}

export default function PairingCourtCard({
  court,
  assignment,
  memberMap,
  onPickSlot,
  onToggleLock,
  onRemoveSlot,
}: Props) {
  const ct = COURT_TYPES[court.type];
  const filled = assignment.slots.filter((s) => s.memberId !== null).length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="font-semibold text-gray-900 flex-1 truncate">
          {court.name}
        </span>
        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${ct.bg} ${ct.text}`}>
          {ct.label}
        </span>
        <span className="text-xs text-gray-400 shrink-0">
          {filled} / {assignment.slots.length}
        </span>
      </div>

      {/* Slots */}
      <div className="space-y-2">
        {assignment.slots.map((slot, i) => {
          if (!slot.memberId) {
            return (
              <button
                key={i}
                onClick={() => onPickSlot(i)}
                className="w-full h-10 rounded-lg border-2 border-dashed border-gray-200 text-gray-400 text-sm hover:border-blue-300 hover:text-blue-500 transition-colors"
              >
                + เพิ่มสมาชิก
              </button>
            );
          }

          const member = memberMap.get(slot.memberId);
          if (!member) return null;
          const skill = SKILL_LEVELS[member.skillLevel];

          return (
            <div
              key={i}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 border transition-colors ${
                slot.locked
                  ? "bg-blue-50 border-blue-200"
                  : "bg-gray-50 border-gray-100"
              }`}
            >
              {/* Skill badge */}
              <span
                className={`${skill.bg} ${skill.text} w-7 h-7 rounded text-xs font-black flex items-center justify-center shrink-0`}
              >
                {skill.label}
              </span>

              {/* Name */}
              <span className="flex-1 text-sm font-medium text-gray-900 truncate">
                {member.name}
              </span>

              {/* Lock toggle */}
              <button
                onClick={() => onToggleLock(i)}
                className={`shrink-0 px-2 py-0.5 rounded text-xs font-semibold transition-colors ${
                  slot.locked
                    ? "bg-blue-200 text-blue-700 hover:bg-blue-300"
                    : "bg-gray-200 text-gray-500 hover:bg-blue-100 hover:text-blue-600"
                }`}
                title={slot.locked ? "ปลดล็อค" : "ล็อค"}
              >
                {slot.locked ? "ล็อค" : "ล็อค?"}
              </button>

              {/* Remove (only when unlocked) */}
              {!slot.locked && (
                <button
                  onClick={() => onRemoveSlot(i)}
                  className="shrink-0 w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors text-lg leading-none"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
