import { Member, SKILL_LEVELS } from "@/lib/badminton";

interface Props {
  member: Member;
  onRemove: (id: string) => void;
}

export default function MemberCard({ member, onRemove }: Props) {
  const skill = SKILL_LEVELS[member.skillLevel];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
      <div
        className={`${skill.bg} ${skill.text} w-10 h-10 rounded-lg flex items-center justify-center font-black text-sm shrink-0`}
      >
        {skill.label}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{member.name}</p>
        <p className={`text-xs font-medium ${skill.text}`}>{skill.description}</p>
        {(member.startTime || member.endTime) && (
          <p className="text-xs text-gray-400 mt-0.5">
            {member.startTime ?? "–"} – {member.endTime ?? "–"}
          </p>
        )}
      </div>
      <button
        onClick={() => onRemove(member.id)}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors text-xl leading-none"
        title="ลบสมาชิก"
      >
        ×
      </button>
    </div>
  );
}
