"use client";

import { useMemo, useState } from "react";
import {
  Court,
  Member,
  COURT_TYPES,
  SKILL_LEVELS,
  SkillLevel,
} from "@/lib/badminton";
import { NumberInput } from "@/components/ui/number-input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
interface HourBlock {
  id: string;
  startTime: string;
  endTime: string;
  memberIds: string[];
  shuttlecocks: number;
}

interface Props {
  courts: Court[];
  members: Member[];
}

function calcHours(start: string, end: string): number {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return Math.max(0, (eh * 60 + em - sh * 60 - sm) / 60);
}

function fmt(n: number): string {
  return `฿${n % 1 === 0 ? n.toLocaleString() : n.toFixed(2)}`;
}

function newBlock(prevEndTime = ""): HourBlock {
  return {
    id: Date.now().toString() + Math.random(),
    startTime: prevEndTime,
    endTime: "",
    memberIds: [],
    shuttlecocks: 0,
  };
}

export default function PriceCalculator({ courts, members }: Props) {
  const [courtId, setCourtId] = useState("");
  const [shuttlecockPrice, setShuttlecockPrice] = useState(20);
  const [blocks, setBlocks] = useState<HourBlock[]>([newBlock()]);

  const court = courts.find((c) => c.id === courtId);
  const pricePerHour = court?.pricePerHour ?? 0;

  // ─── Derived calculations ──────────────────────────────────────────────────

  const { blockCalcs, memberTotals } = useMemo(() => {
    const blockCalcs = blocks.map((b) => {
      const hours = calcHours(b.startTime, b.endTime);
      const n = b.memberIds.length;
      const courtFee = pricePerHour;
      const shuttleFee = b.shuttlecocks * shuttlecockPrice;
      const courtPP = n > 0 ? courtFee / n : 0;
      const shuttlePP = n > 0 ? shuttleFee / n : 0;
      return { hours, courtFee, shuttleFee, courtPP, shuttlePP };
    });

    const memberTotals = new Map<string, number>();
    blocks.forEach((b, i) => {
      const { courtPP, shuttlePP } = blockCalcs[i];
      for (const mid of b.memberIds) {
        memberTotals.set(
          mid,
          (memberTotals.get(mid) ?? 0) + courtPP + shuttlePP,
        );
      }
    });

    return { blockCalcs, memberTotals };
  }, [blocks, pricePerHour, shuttlecockPrice]);

  const membersWithCost = members.filter((m) => memberTotals.has(m.id));
  const grandTotal = [...memberTotals.values()].reduce((a, b) => a + b, 0);

  // ─── Block mutators ────────────────────────────────────────────────────────

  function updateBlock(id: string, patch: Partial<HourBlock>) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    );
  }

  function removeBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  function addBlock() {
    const last = blocks[blocks.length - 1];
    setBlocks((prev) => [...prev, newBlock(last?.endTime)]);
  }

  function toggleMember(blockId: string, memberId: string) {
    const block = blocks.find((b) => b.id === blockId)!;
    const memberIds = block.memberIds.includes(memberId)
      ? block.memberIds.filter((id) => id !== memberId)
      : [...block.memberIds, memberId];
    updateBlock(blockId, { memberIds });
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Global settings */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="สนาม">
          <Select
            onValueChange={(v) => setCourtId(v ?? "")}
            value={courtId || null}
          >
            <SelectTrigger className="w-full">
              {court ? (
                <span className="flex flex-1 text-left text-sm truncate">
                  {court.name} ({COURT_TYPES[court.type].label}) — ฿{court.pricePerHour}/ชม.
                </span>
              ) : (
                <SelectValue placeholder="-- เลือกสนาม --" />
              )}
            </SelectTrigger>
            <SelectContent>
              {courts.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.name} ({COURT_TYPES[c.type].label}) — ฿{c.pricePerHour}/ชม.
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* <select
            value={courtId}
            onChange={(e) => setCourtId(e.target.value)}
            className="w-full h-9 px-2.5 border border-input rounded-md text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            <option value="">-- เลือกสนาม --</option>
            {courts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({COURT_TYPES[c.type].label}) — ฿{c.pricePerHour}/ชม.
              </option>
            ))}
          </select> */}
        </Field>
        <Field label="ราคาลูก / ลูก (บาท)">
          <NumberInput
            value={shuttlecockPrice}
            onChange={setShuttlecockPrice}
            step={5}
          />
        </Field>
      </div>

      {/* Hour blocks */}
      {blocks.map((block, idx) => {
        const { hours, courtPP, shuttlePP } = blockCalcs[idx];
        const hasActivity = hours > 0 || block.shuttlecocks > 0;
        const hasPlayers = block.memberIds.length > 0;

        return (
          <div
            key={block.id}
            className="bg-white rounded-xl border border-gray-200 p-4 space-y-3"
          >
            {/* Block header */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                ชั่วโมงที่ {idx + 1}
              </span>
              {blocks.length > 1 && (
                <button
                  onClick={() => removeBlock(block.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-xl leading-none w-7 h-7 flex items-center justify-center"
                >
                  ×
                </button>
              )}
            </div>

            {/* Time range */}

            {hours > 0 && (
              <p className="text-xs text-blue-600 font-medium -mt-1">
                1 ชั่วโมง
              </p>
            )}

            {/* Member toggles */}
            {members.length > 0 && (
              <div>
                <span className="text-xs font-medium text-gray-500 mb-2 block">
                  ผู้เล่นในชั่วโมงนี้ ({block.memberIds.length} คน)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {members.map((m) => {
                    const active = block.memberIds.includes(m.id);
                    const skill = SKILL_LEVELS[m.skillLevel as SkillLevel];
                    return (
                      <button
                        key={m.id}
                        onClick={() => toggleMember(block.id, m.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border-2 transition-all
                          ${skill.bg} ${skill.text}
                          ${active ? "border-current" : "border-transparent opacity-35 hover:opacity-60"}`}
                      >
                        {skill.label} · {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shuttlecocks */}
            <Field label="ลูกที่ใช้ในชั่วโมงนี้">
              <NumberInput
                value={block.shuttlecocks}
                onChange={(v) => updateBlock(block.id, { shuttlecocks: v })}
              />
            </Field>

            {/* Per-block preview */}
            {hasActivity && hasPlayers && (
              <div className="bg-gray-50 rounded-lg p-3 text-xs space-y-1.5">
                <div className="flex justify-between text-gray-500">
                  <span>
                    ค่าสนาม ฿{pricePerHour} × {1} ชม.
                    {" ÷ "}
                    {block.memberIds.length} คน
                  </span>
                  <span className="font-semibold">{fmt(courtPP)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>
                    ค่าลูก {block.shuttlecocks} ลูก × ฿{shuttlecockPrice}
                    {" ÷ "}
                    {block.memberIds.length} คน
                  </span>
                  <span className="font-semibold">{fmt(shuttlePP)}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-700 border-t border-gray-200 pt-1.5 mt-0.5">
                  <span>รวมต่อคน (ชม. {idx + 1})</span>
                  <span className="text-blue-600">
                    {fmt(courtPP + shuttlePP)}
                  </span>
                </div>
              </div>
            )}

            {hasActivity && !hasPlayers && members.length > 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                เลือกผู้เล่นเพื่อคำนวนค่าใช้จ่ายต่อคน
              </p>
            )}
          </div>
        );
      })}

      {/* Add block */}
      <button
        onClick={addBlock}
        className="w-full py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
      >
        + เพิ่มชั่วโมง
      </button>

      {/* Per-person summary */}
      {membersWithCost.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            สรุปค่าใช้จ่ายต่อคน
          </p>
          <div className="space-y-2.5">
            {membersWithCost.map((m) => {
              const total = memberTotals.get(m.id)!;
              const skill = SKILL_LEVELS[m.skillLevel as SkillLevel];
              return (
                <div key={m.id} className="flex items-center gap-2.5 text-sm">
                  <span
                    className={`${skill.bg} ${skill.text} px-2 py-0.5 rounded text-xs font-bold shrink-0`}
                  >
                    {skill.label}
                  </span>
                  <span className="flex-1 text-gray-700 truncate">
                    {m.name}
                  </span>
                  <span className="font-semibold text-gray-900 shrink-0">
                    {fmt(total)}
                  </span>
                </div>
              );
            })}
            <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
              <span className="font-bold text-gray-900 text-base">
                รวมทั้งหมด
              </span>
              <span className="font-black text-xl text-blue-600">
                {fmt(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Fallback: no members, show plain total */}
      {members.length === 0 &&
        blocks.some(
          (b, i) => blockCalcs[i].hours > 0 || b.shuttlecocks > 0,
        ) && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
              สรุปค่าใช้จ่าย
            </p>
            <div className="space-y-2 text-sm">
              {blocks.map((b, i) => {
                const { courtFee, shuttleFee, hours } = blockCalcs[i];
                if (hours === 0 && b.shuttlecocks === 0) return null;
                return (
                  <div
                    key={b.id}
                    className="flex justify-between text-gray-600"
                  >
                    <span>ชม. {i + 1}</span>
                    <span>{fmt(courtFee + shuttleFee)}</span>
                  </div>
                );
              })}
              <div className="border-t border-gray-200 pt-3 flex justify-between">
                <span className="font-bold text-gray-900">รวมทั้งหมด</span>
                <span className="font-black text-xl text-blue-600">
                  {fmt(
                    blocks.reduce(
                      (sum, _, i) =>
                        sum + blockCalcs[i].courtFee + blockCalcs[i].shuttleFee,
                      0,
                    ),
                  )}
                </span>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
