"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Leaderboard from "@/components/Leaderboard";
import ProfileCard from "@/components/ProfileCard";
import { PARTICIPANTS } from "@/lib/participants";

// traitor alert — participants who did not pick Clemson (shown once CBB data loads)
function TraitorBanner({ standings }) {
  if (!standings?.length) return null;
  const traitors = standings.filter((s) => s.clemsonLoyalty?.loyal === false);
  if (!traitors.length) return null;

  return (
    <div
      className="rounded-2xl border px-5 py-4 mb-6"
      style={{ backgroundColor: "#FFF1F2", borderColor: "#FECDD3" }}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0">🔥</span>
        <div>
          <p className="font-black text-red-700 text-base">TRAITOR ALERT</p>
          <p className="text-sm text-red-600 mt-0.5">
            {traitors.map((t) => t.name).join(", ")} did not pick Clemson to advance.
            Shame has been noted.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
  const [standings, setStandings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState("Jack");
  const [sortFilter, setSortFilter] = useState("all");
  const [view, setView] = useState("table"); // "table" | "cards"

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/leaderboard");
        if (res.ok) {
          const data = await res.json();
          setStandings(data.data ?? []);
        }
      } catch {
        // no standings yet
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // filter participants for the card grid
  const filteredParticipants = (() => {
    if (sortFilter === "all") return PARTICIPANTS;
    if (sortFilter === "loyal") return PARTICIPANTS.filter((p) => {
      const s = standings?.find((x) => x.name === p.name);
      return s?.clemsonLoyalty?.loyal === true;
    });
    if (sortFilter === "traitors") return PARTICIPANTS.filter((p) => {
      const s = standings?.find((x) => x.name === p.name);
      return s?.clemsonLoyalty?.loyal === false;
    });
    return PARTICIPANTS;
  })();

  const hasCBB = standings?.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentUser={currentUser} onUserChange={setCurrentUser} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* page header */}
        <div className="mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-black" style={{ color: "#522D80" }}>
                Leaderboard
              </h1>
              <p className="text-gray-500 mt-1">
                {hasCBB
                  ? `${standings.length} brackets submitted — standings update live`
                  : "Showing CFB all-time standings — submit your bracket to see CBB rankings"}
              </p>
            </div>
            <Link
              href="/bracket"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-md hover:shadow-lg transition-all active:scale-95"
              style={{ backgroundColor: "#F56600" }}
            >
              My Bracket
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>

        {/* traitor banner */}
        {hasCBB && <TraitorBanner standings={standings} />}

        {/* loading state */}
        {loading && (
          <div className="flex justify-center py-12">
            <div
              className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
              style={{ borderColor: "#522D80", borderTopColor: "transparent", borderWidth: 3 }}
            />
          </div>
        )}

        {/* standings table */}
        {!loading && (
          <div className="mb-10">
            <Leaderboard standings={standings} />
          </div>
        )}

        {/* divider + section header */}
        <div className="flex items-center justify-between mb-6 mt-10">
          <div>
            <h2 className="text-xl font-black" style={{ color: "#522D80" }}>
              Bracket Analysis
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              Individual profiles for all 17 competitors
            </p>
          </div>

          {/* filter pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { key: "all", label: "All 17" },
              { key: "loyal", label: "🐯 Loyal" },
              { key: "traitors", label: "🔥 Traitors" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setSortFilter(f.key)}
                className={[
                  "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all",
                  sortFilter === f.key
                    ? "border-transparent text-white shadow-sm"
                    : "bg-white border-gray-200 text-gray-600 hover:border-gray-300",
                ].join(" ")}
                style={
                  sortFilter === f.key
                    ? { backgroundColor: "#522D80" }
                    : {}
                }
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* profile card grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredParticipants.map((p) => (
            <ProfileCard
              key={p.name}
              participant={p}
              standings={standings}
            />
          ))}
        </div>

        {filteredParticipants.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🤷</p>
            <p className="font-semibold">
              {sortFilter === "loyal"
                ? "No brackets submitted yet — Clemson loyalty TBD"
                : "No traitors detected — for now"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
