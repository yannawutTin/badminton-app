import {
  Court,
  Member,
  CourtAssignment,
  PairingRound,
  Slot,
  SLOTS_PER_COURT,
} from "./badminton";

function pairKey(a: string, b: string) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildSeenPairs(history: PairingRound[]): Set<string> {
  const seen = new Set<string>();
  for (const round of history) {
    for (const a of round.assignments) {
      const ids = a.slots
        .map((s) => s.memberId)
        .filter((id): id is string => id !== null);
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++)
          seen.add(pairKey(ids[i], ids[j]));
    }
  }
  return seen;
}

export function emptyAssignments(courts: Court[]): CourtAssignment[] {
  return courts.map((c) => ({
    courtId: c.id,
    slots: Array.from({ length: SLOTS_PER_COURT }, () => ({
      memberId: null,
      locked: false,
    })),
  }));
}

/** Fill empty slots randomly, minimising repeat pairs from history. */
export function randomPair(
  courts: Court[],
  members: Member[],
  current: CourtAssignment[],
  history: PairingRound[],
): CourtAssignment[] {
  const seenPairs = buildSeenPairs(history);
  const assignMap = new Map(current.map((a) => [a.courtId, a]));

  // IDs that are locked somewhere — they stay put
  const lockedGlobal = new Set<string>();
  for (const a of current)
    for (const s of a.slots)
      if (s.locked && s.memberId) lockedGlobal.add(s.memberId);

  // Pool = everyone not locked
  const pool = shuffle(
    members.filter((m) => !lockedGlobal.has(m.id)).map((m) => m.id),
  );
  const usedFromPool = new Set<string>();

  const resultMap = new Map<string, CourtAssignment>();

  // Shuffle court order so no court is always first to get fresh pairings
  for (const court of courts) {
    const existing = assignMap.get(court.id);
    const lockedIds = (existing?.slots ?? [])
      .filter((s) => s.locked && s.memberId)
      .map((s) => s.memberId as string);
    const needed = SLOTS_PER_COURT - lockedIds.length;
    const courtMembers = [...lockedIds]; // starts with locked members

    for (let i = 0; i < needed; i++) {
      const available = pool.filter((id) => !usedFromPool.has(id));
      if (available.length === 0) break;
      // Greedy: pick candidate with fewest past pairings with current courtMembers
      let bestId = available[0];
      let bestScore = Infinity;
      for (const id of available) {
        const score = courtMembers.filter((cm) =>
          seenPairs.has(pairKey(id, cm)),
        ).length;
        if (score < bestScore) {
          bestScore = score;
          bestId = id;
        }
      }

      courtMembers.push(bestId);
      usedFromPool.add(bestId);
    }

    const slots: Slot[] = [
      ...lockedIds.map((id) => ({ memberId: id, locked: true })),
      ...courtMembers.slice(lockedIds.length).map((id) => ({
        memberId: id,
        locked: false,
      })),
      ...Array.from(
        { length: Math.max(0, SLOTS_PER_COURT - courtMembers.length) },
        (): Slot => ({ memberId: null, locked: false }),
      ),
    ];

    resultMap.set(court.id, { courtId: court.id, slots });
  }

  return courts.map((c) => resultMap.get(c.id)!);
}
