"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Court,
  INITIAL_COURTS,
  Member,
  CourtAssignment,
  PairingRound,
} from "@/lib/badminton";
import {
  getConsent,
  acceptConsent,
  loadCourts,
  saveCourts,
  loadMembers,
  saveMembers,
  loadAssignments,
  saveAssignments,
  loadPairingHistory,
  savePairingHistory,
} from "@/lib/storage";
import CourtsTab from "@/components/CourtsTab";
import MembersTab from "@/components/MembersTab";
import PriceCalculator from "@/components/PriceCalculator";
import PairingTab from "@/components/PairingTab";
import CookieBanner from "@/components/CookieBanner";

type Tab = "courts" | "members" | "pairing" | "calculator";

const TABS: { id: Tab; label: string }[] = [
  { id: "courts", label: "สนาม" },
  { id: "members", label: "สมาชิก" },
  { id: "pairing", label: "จับคู่" },
  { id: "calculator", label: "คำนวนราคา" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("courts");
  const [courts, setCourts] = useState<Court[]>(() => loadCourts());
  const [members, setMembers] = useState<Member[]>(() => loadMembers());
  const [assignments, setAssignments] = useState<CourtAssignment[]>(() =>
    loadAssignments(),
  );
  const [pairingHistory, setPairingHistory] = useState<PairingRound[]>(() =>
    loadPairingHistory(),
  );
  const [hasConsent, setHasConsent] = useState(() => getConsent());
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    if (mounted) saveCourts(courts);
  }, [courts, mounted]);
  useEffect(() => {
    if (mounted) saveMembers(members);
  }, [members, mounted]);

  // function addAssignment(data: Omit<CourtAssignment, "id">) {
  //   setAssignments((prev) => [...prev, { ...data, id: Date.now().toString() }]);
  // }
  // function removeAssignment(id: string) {
  //   setAssignments((prev) => prev.filter((a) => a.id !== id));
  // }

  useEffect(() => {
    if (mounted) saveAssignments(assignments);
  }, [assignments, mounted]);
  useEffect(() => {
    if (mounted) savePairingHistory(pairingHistory);
  }, [pairingHistory, mounted]);

  function addCourt(data: Omit<Court, "id">) {
    setCourts((prev) => [...prev, { ...data, id: Date.now().toString() }]);
  }
  function removeCourt(id: string) {
    setCourts((prev) => prev.filter((c) => c.id !== id));
    setAssignments((prev) => prev.filter((a) => a.courtId !== id));
  }

  function addMember(data: Omit<Member, "id">) {
    setMembers((prev) => [...prev, { ...data, id: Date.now().toString() }]);
  }
  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    // Remove member from any assignments
    setAssignments((prev) =>
      prev.map((a) => ({
        ...a,
        slots: a.slots.map((s) =>
          s.memberId === id ? { memberId: null, locked: false } : s,
        ),
      })),
    );
  }

  function handleAccept() {
    acceptConsent();
    setHasConsent(true);
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans relative overflow-hidden">
      <Image
        className="absolute top-10 z-100 left-10 w-12 h-12 rounded-full object-cover active:scale-300 hover:scale-300 transition-0 transition-transform"
        src="/image.png"
        width={500}
        height={500}
        alt="Picture of the author"
      />

      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex flex-col items-center px-4 pt-5 pb-0">
          <div className="text-center">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-1">
              Badminton Manager
            </p>
            <h1 className="text-2xl font-bold text-gray-900">
              จัดการสนามแบดมินตัน
            </h1>
          </div>

          <div className="flex items-center justify-center mt-4 overflow-x-auto w-full">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {tab === "courts" && (
          <CourtsTab courts={courts} onAdd={addCourt} onRemove={removeCourt} />
        )}
        {tab === "members" && (
          <MembersTab
            members={members}
            onAdd={addMember}
            onRemove={removeMember}
          />
        )}
        {tab === "pairing" && (
          <PairingTab
            courts={courts}
            members={members}
            assignments={assignments}
            history={pairingHistory}
            onAssignmentsChange={setAssignments}
            onHistoryChange={setPairingHistory}
          />
        )}
        {tab === "calculator" && (
          <PriceCalculator courts={courts} members={members} />
        )}
      </main>

      {mounted && !hasConsent && <CookieBanner onAccept={handleAccept} />}
    </div>
  );
}
