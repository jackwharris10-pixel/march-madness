"use client";

import { useState, useEffect, useCallback } from "react";
import { PARTICIPANTS } from "@/lib/participants";
import { TEAMS, REGIONS, ROUND_64_PAIRS, PICKS_LOCK_TIME } from "@/lib/bracket-data";
import Bracket from "@/components/Bracket";

// ─── picks state shape ────────────────────────────────────────────────────────
// internally we store picks as:
// {
//   East: { round1: [w,...], round2: [...], round3: [...], round4: [...] },
//   West: {...}, Midwest: {...}, South: {...},
//   finalFour: { semi1, semi2, championship },
//   tiebreaker: number
// }
//
// when saving to API we flatten to { [gameId]: teamName } (what scoring.js expects)

function emptyRegionPicks() {
  return { round1: [], round2: [], round3: [], round4: [] };
}

function emptyPicks() {
  return {
    East: emptyRegionPicks(),
    West: emptyRegionPicks(),
    Midwest: emptyRegionPicks(),
    South: emptyRegionPicks(),
    finalFour: { semi1: null, semi2: null, championship: null },
    tiebreaker: null,
  };
}

// flatten nested picks to { [gameId]: teamName } for API storage
function flattenPicks(picks) {
  const flat = {};
  for (const region of REGIONS) {
    const rp = picks[region] || {};
    (rp.round1 || []).forEach((w, i) => { if (w) flat[`${region}-r0-g${i}`] = w; });
    (rp.round2 || []).forEach((w, i) => { if (w) flat[`${region}-r1-g${i}`] = w; });
    (rp.round3 || []).forEach((w, i) => { if (w) flat[`${region}-r2-g${i}`] = w; });
    (rp.round4 || []).forEach((w, i) => { if (w) flat[`${region}-r3-g${i}`] = w; });
  }
  const ff = picks.finalFour || {};
  if (ff.semi1) flat["ff-g0"] = ff.semi1;
  if (ff.semi2) flat["ff-g1"] = ff.semi2;
  if (ff.championship) flat["championship"] = ff.championship;
  return flat;
}

// inflate flat picks { [gameId]: teamName } back to nested structure
function inflatePicks(flat) {
  if (!flat || typeof flat !== "object") return emptyPicks();
  const p = emptyPicks();
  for (const [gameId, winner] of Object.entries(flat)) {
    if (!winner) continue;
    if (gameId === "championship") { p.finalFour.championship = winner; continue; }
    if (gameId === "ff-g0") { p.finalFour.semi1 = winner; continue; }
    if (gameId === "ff-g1") { p.finalFour.semi2 = winner; continue; }
    // regional: "{Region}-r{round}-g{game}"
    const m = gameId.match(/^(\w+)-r(\d+)-g(\d+)$/);
    if (!m) continue;
    const [, region, r, g] = m;
    const roundIdx = parseInt(r, 10);
    const gameIdx = parseInt(g, 10);
    if (!p[region]) continue;
    const roundKey = `round${roundIdx + 1}`;
    if (!p[region][roundKey]) p[region][roundKey] = [];
    p[region][roundKey][gameIdx] = winner;
  }
  return p;
}

// ─── cascade logic ────────────────────────────────────────────────────────────
// when a pick changes, downstream picks that depended on the old pick must be cleared

function clearDownstream(picks, region, fromRoundIdx, fromGameIdx, oldWinner) {
  if (!oldWinner) return picks;
  const updated = JSON.parse(JSON.stringify(picks));

  // clear forward through all subsequent rounds in the region
  let gameIdx = fromGameIdx;
  for (let r = fromRoundIdx + 1; r <= 3; r++) {
    const roundKey = `round${r + 1}`;
    const winnerAtSlot = (updated[region][roundKey] || [])[Math.floor(gameIdx / 2)];
    if (winnerAtSlot !== oldWinner) break; // wasn't propagated, stop
    const parentIdx = Math.floor(gameIdx / 2);
    if (!updated[region][roundKey]) updated[region][roundKey] = [];
    const prev = updated[region][roundKey][parentIdx];
    updated[region][roundKey][parentIdx] = null;
    // if this was the champ going to final four, clear that too
    if (r === 3 && prev) {
      const ff = updated.finalFour;
      if (region === "East" || region === "West") {
        if (ff.semi1 === prev) {
          ff.semi1 = null;
          if (ff.championship === prev) { ff.championship = null; }
        }
      }
      if (region === "Midwest" || region === "South") {
        if (ff.semi2 === prev) {
          ff.semi2 = null;
          if (ff.championship === prev) { ff.championship = null; }
        }
      }
    }
    gameIdx = Math.floor(gameIdx / 2);
    oldWinner = prev;
    if (!oldWinner) break;
  }

  return updated;
}

// ─── confetti ─────────────────────────────────────────────────────────────────
function Confetti({ show }) {
  const pieces = Array.from({ length: 60 }, (_, i) => i);
  const colors = ["#F56600", "#522D80", "#FCD34D", "#34D399", "#60A5FA", "#F472B6"];

  if (!show) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((i) => (
        <div
          key={i}
          className="absolute animate-bounce"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-${10 + Math.random() * 10}%`,
            width: `${6 + Math.random() * 8}px`,
            height: `${6 + Math.random() * 8}px`,
            backgroundColor: colors[i % colors.length],
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            animationDuration: `${0.8 + Math.random() * 1.5}s`,
            animationDelay: `${Math.random() * 0.5}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
            // fall animation via CSS custom property
            animation: `confetti-fall ${1.5 + Math.random() * 2}s ease-in ${Math.random() * 0.8}s forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── page component ───────────────────────────────────────────────────────────

export default function BracketPage() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [picks, setPicks] = useState(emptyPicks());
  const [loading, setLoading] = useState(false);
  const [submitState, setSubmitState] = useState("idle"); // idle | submitting | success | error
  const [submitError, setSubmitError] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // check if picks are locked
  const isLocked = new Date() >= PICKS_LOCK_TIME;

  // load picks when user changes
  useEffect(() => {
    if (!selectedUser) return;
    setLoading(true);
    fetch(`/api/picks?name=${encodeURIComponent(selectedUser)}`)
      .then((r) => r.json())
      .then((json) => {
        const data = json.data;
        if (data && data.picks) {
          // check if picks are already in nested format or flat
          const isFlat = Object.keys(data.picks).some((k) => k.includes("-r") || k === "championship" || k === "ff-g0");
          const inflated = isFlat ? inflatePicks(data.picks) : { ...emptyPicks(), ...data.picks };
          // always carry tiebreaker through so Bracket component can sync it
          inflated.tiebreaker = data.tiebreaker ?? null;
          setPicks(inflated);
        } else {
          setPicks(emptyPicks());
        }
      })
      .catch(() => setPicks(emptyPicks()))
      .finally(() => setLoading(false));
  }, [selectedUser]);

  // handle pick events from Bracket
  const handlePick = useCallback((event) => {
    if (isLocked) return;

    setPicks((prev) => {
      let updated = JSON.parse(JSON.stringify(prev));

      if (event.type === "regional") {
        const { region, roundIdx, gameIdx, winner } = event;
        const roundKey = `round${roundIdx + 1}`;

        // get old winner to cascade-clear downstream
        const oldWinner = (updated[region][roundKey] || [])[gameIdx];

        if (!updated[region][roundKey]) updated[region][roundKey] = [];
        updated[region][roundKey][gameIdx] = winner;

        // cascade clear downstream if old winner was different
        if (oldWinner && oldWinner !== winner) {
          updated = clearDownstream(updated, region, roundIdx, gameIdx, oldWinner);
        }
      } else if (event.type === "finalFour") {
        const { matchupKey, winner } = event;
        const ff = updated.finalFour;
        const old = ff[matchupKey];
        ff[matchupKey] = winner;
        // if championship depended on the old semi winner, clear it
        if (matchupKey !== "championship" && old && ff.championship === old) {
          ff.championship = null;
        }
      }

      return updated;
    });
  }, [isLocked]);

  // submit picks
  async function handleSubmit(picksWithTiebreaker) {
    if (!selectedUser) return;
    setSubmitState("submitting");
    setSubmitError(null);

    try {
      const flatPicks = flattenPicks(picksWithTiebreaker);
      const res = await fetch("/api/picks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedUser,
          picks: flatPicks,
          tiebreaker: picksWithTiebreaker.tiebreaker,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save picks");
      }

      setSubmitState("success");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    } catch (err) {
      setSubmitState("error");
      setSubmitError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Confetti show={showConfetti} />

      {/* ─── header ─── */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          {/* logo + title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-clemson-orange flex items-center justify-center">
              <span className="text-white font-black text-sm">M</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">The Pick&apos;em</h1>
              <p className="text-[10px] text-gray-400 leading-tight">March Madness 2026</p>
            </div>
          </div>

          {/* picks lock warning */}
          {!isLocked && (
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span className="text-xs text-amber-700 font-medium">
                Picks lock Thursday, March 19 at 12:00 PM ET
              </span>
            </div>
          )}
          {isLocked && (
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-red-600 font-medium">Bracket Locked</span>
            </div>
          )}

          {/* user selector */}
          <div className="flex items-center gap-2">
            {selectedUser && (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: PARTICIPANTS.find((p) => p.name === selectedUser)?.color || "#522D80" }}
              >
                {PARTICIPANTS.find((p) => p.name === selectedUser)?.initials || selectedUser[0]}
              </div>
            )}
            <select
              value={selectedUser || ""}
              onChange={(e) => {
                setSelectedUser(e.target.value || null);
                setSubmitState("idle");
                setSubmitError(null);
              }}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-800 font-medium outline-none focus:border-clemson-purple focus:ring-2 focus:ring-clemson-purple/20 transition-all"
            >
              <option value="">Select your name...</option>
              {PARTICIPANTS.map((p) => (
                <option key={p.name} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* ─── main content ─── */}
      <main className="max-w-screen-2xl mx-auto px-4 py-6">
        {/* no user selected */}
        {!selectedUser && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="w-20 h-20 rounded-2xl bg-clemson-orange/10 flex items-center justify-center">
              <span className="text-4xl">🏀</span>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Pick Your Bracket</h2>
              <p className="text-gray-500 text-sm max-w-sm">
                Select your name above to get started. Fill all 63 picks to submit.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {PARTICIPANTS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setSelectedUser(p.name)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 hover:border-clemson-orange hover:shadow-md transition-all duration-150 bg-white text-sm font-medium text-gray-700"
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.initials}
                  </span>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* loading */}
        {selectedUser && loading && (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-clemson-orange border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Loading {selectedUser}&apos;s picks...</p>
            </div>
          </div>
        )}

        {/* bracket */}
        {selectedUser && !loading && (
          <>
            {/* success banner */}
            {submitState === "success" && (
              <div className="mb-4 flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <span className="text-green-500 text-lg">✓</span>
                <div>
                  <p className="text-sm font-semibold text-green-800">Bracket submitted!</p>
                  <p className="text-xs text-green-600">Good luck, {selectedUser}. May the bracket gods be with you.</p>
                </div>
              </div>
            )}

            {/* error banner */}
            {submitState === "error" && submitError && (
              <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <span className="text-red-500 text-lg">!</span>
                <div>
                  <p className="text-sm font-semibold text-red-800">Submission failed</p>
                  <p className="text-xs text-red-600">{submitError}</p>
                </div>
              </div>
            )}

            <Bracket
              picks={picks}
              results={{}}
              onPick={handlePick}
              onSubmit={handleSubmit}
              currentUser={selectedUser}
              isLocked={isLocked}
            />
          </>
        )}
      </main>
    </div>
  );
}
