import { Court, Member, INITIAL_COURTS, CourtAssignment, PairingRound } from "./badminton";

const CONSENT_KEY = "badminton_consent";
const COURTS_KEY  = "badminton_courts";
const MEMBERS_KEY = "badminton_members";

// ─── Cookie consent (stored as actual cookie) ────────────────────────────────

export function getConsent(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((c) =>
    c.trim().startsWith(CONSENT_KEY + "=true")
  );
}

export function acceptConsent(): void {
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1);
  document.cookie = `${CONSENT_KEY}=true; expires=${expires.toUTCString()}; path=/; SameSite=Strict`;
}

// ─── App data (stored in localStorage) ───────────────────────────────────────

export function loadCourts(): Court[] {
  try {
    const raw = localStorage.getItem(COURTS_KEY);
    return raw ? (JSON.parse(raw) as Court[]) : INITIAL_COURTS;
  } catch {
    return INITIAL_COURTS;
  }
}

export function saveCourts(courts: Court[]): void {
  localStorage.setItem(COURTS_KEY, JSON.stringify(courts));
}

export function loadMembers(): Member[] {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    return raw ? (JSON.parse(raw) as Member[]) : [];
  } catch {
    return [];
  }
}

export function saveMembers(members: Member[]): void {
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
}

const ASSIGNMENTS_KEY = "badminton_assignments";
const HISTORY_KEY     = "badminton_history";

export function loadAssignments(): CourtAssignment[] {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    return raw ? (JSON.parse(raw) as CourtAssignment[]) : [];
  } catch {
    return [];
  }
}

export function saveAssignments(assignments: CourtAssignment[]): void {
  localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
}

export function loadPairingHistory(): PairingRound[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as PairingRound[]) : [];
  } catch {
    return [];
  }
}

export function savePairingHistory(history: PairingRound[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}
