export type SkillLevel = "BG" | "N" | "C" | "B" | "A" | "S";
export type CourtType = "standard" | "premium" | "vip";

export interface Court {
  id: string;
  name: string;
  type: CourtType;
  pricePerHour: number;
}

export const SKILL_LEVELS: Record<
  SkillLevel,
  { label: string; description: string; bg: string; text: string }
> = {
  BG: {
    label: "BG",
    description: "มือใหม่",
    bg: "bg-slate-100",
    text: "text-slate-600",
  },
  N: {
    label: "N",
    description: "มือใหม่",
    bg: "bg-slate-100",
    text: "text-slate-600",
  },
  C: {
    label: "C",
    description: "พื้นฐาน",
    bg: "bg-green-100",
    text: "text-green-700",
  },
  B: {
    label: "B",
    description: "กลาง",
    bg: "bg-blue-100",
    text: "text-blue-700",
  },
  A: {
    label: "A",
    description: "เก่ง",
    bg: "bg-purple-100",
    text: "text-purple-700",
  },
  S: {
    label: "S",
    description: "โปร",
    bg: "bg-amber-100",
    text: "text-amber-700",
  },
};

export const COURT_TYPES: Record<
  CourtType,
  { label: string; bg: string; text: string }
> = {
  standard: { label: "Standard", bg: "bg-slate-100", text: "text-slate-600" },
  premium: { label: "Premium", bg: "bg-blue-100", text: "text-blue-700" },
  vip: { label: "VIP", bg: "bg-amber-100", text: "text-amber-700" },
};

export interface Member {
  id: string;
  name: string;
  skillLevel: SkillLevel;
  startTime?: string;
  endTime?: string;
}

export interface Slot {
  memberId: string | null;
  locked: boolean;
}

export interface CourtAssignment {
  courtId: string;
  slots: Slot[];
}

export interface PairingRound {
  id: string;
  assignments: CourtAssignment[];
}

export const SLOTS_PER_COURT = 4;

export const INITIAL_COURTS: Court[] = [];
