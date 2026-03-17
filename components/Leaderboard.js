"use client";

import { useState, useMemo } from "react";
import { PARTICIPANTS } from "@/lib/participants";

// rank medal colors
const MEDAL_COLORS = {
  1: { bg: "#FEF9C3", border: "#FDE047", text: "#854D0E" },
  2: { bg: "#F1F5F9", border: "#CBD5E1", text: "#475569" },
  3: { bg: "#FEF3E8", border: "#FDBA74", text: "#9A3412" },
};

// profile type pill colors
const PROFILE_COLORS = {
  "Chalk Walker": { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  "Chaos Agent": { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3" },
  "Cinderella Believer": { bg: "#F0FDF4", text: "#15803D", border: "#BBF7D0" },
  "Conference Loyalist": { bg: "#F5F3FF", text: "#6D28D9", border: "#DDD6FE" },
  Homer: { bg: "#FFF7ED", text: "#C2410C", border: "#FED7AA" },
  "Stat Goblin": { bg: "#ECFDF5", text: "#065F46", border: "#A7F3D0" },
};

function profileStyle(type) {
  return PROFILE_COLORS[type] ?? { bg: "#F3F4F6", text: "#374151", border: "#E5E7EB" };
}

// ─── avatar circle ────────────────────────────────────────────────────────────
function Avatar({ participant, size = "md" }) {
  const sizeClass = size === "lg" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs";
  return (
    <div
      className={`${sizeClass} rounded-full flex items-center justify-center font-black text-white shrink-0 shadow-sm`}
      style={{ backgroundColor: participant.color }}
    >
      {participant.initials}
    </div>
  );
}

// ─── rank display ─────────────────────────────────────────────────────────────
function RankDisplay({ rank }) {
  if (rank === 1) return <span className="text-xl">🥇</span>;
  if (rank === 2) return <span className="text-xl">🥈</span>;
  if (rank === 3) return <span className="text-xl">🥉</span>;
  return (
    <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
      {rank}
    </span>
  );
}

// ─── clemson loyalty indicator ────────────────────────────────────────────────
function ClemsonBadge({ loyal }) {
  if (loyal) {
    return (
      <span className="inline-flex items-center gap-1 text-sm" title="Loyal Tiger">
        🐯
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm" title="TRAITOR">
      🔥
    </span>
  );
}

// ─── win probability bar ──────────────────────────────────────────────────────
function WinBar({ pct }) {
  const clamped = Math.min(Math.max(pct ?? 0, 0), 100);
  return (
    <div className="flex items-center gap-2 min-w-[100px]">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${clamped}%`,
            backgroundColor: clamped >= 60 ? "#16A34A" : clamped >= 35 ? "#F56600" : "#DC2626",
          }}
        />
      </div>
      <span className="text-xs font-semibold text-gray-500 w-8 text-right">
        {clamped}%
      </span>
    </div>
  );
}

// ─── sort button ──────────────────────────────────────────────────────────────
function SortButton({ label, column, current, direction, onClick }) {
  const active = current === column;
  return (
    <button
      onClick={() => onClick(column)}
      className={[
        "flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap",
        active
          ? "bg-orange-50 text-clemson-orange"
          : "text-gray-500 hover:text-gray-700 hover:bg-gray-50",
      ].join(" ")}
      style={active ? { color: "#F56600" } : {}}
    >
      {label}
      {active && (
        <svg
          className={`w-3 h-3 transition-transform ${direction === "asc" ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      )}
    </button>
  );
}

// ─── main Leaderboard ─────────────────────────────────────────────────────────
export default function Leaderboard({ standings = null }) {
  // standings come from the API; fall back to CFB data when no CBB picks exist
  const [sortCol, setSortCol] = useState("cfbAllTime");
  const [sortDir, setSortDir] = useState("desc");

  function handleSort(col) {
    if (col === sortCol) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
  }

  // merge API standings with participant metadata
  const rows = useMemo(() => {
    const standingsMap = {};
    if (standings) {
      for (const s of standings) {
        standingsMap[s.name] = s;
      }
    }

    return PARTICIPANTS.map((p) => {
      const s = standingsMap[p.name];
      return {
        ...p,
        cbbScore: s?.score ?? null,
        maxPossible: s?.maxPossible ?? null,
        cbbRank: s?.rank ?? null,
        profile: s?.profile ?? null,
        clemsonLoyalty: s?.clemsonLoyalty ?? null,
        tiebreaker: s?.tiebreaker ?? null,
        submittedAt: s?.submittedAt ?? null,
      };
    });
  }, [standings]);

  const sorted = useMemo(() => {
    const r = [...rows];
    r.sort((a, b) => {
      let va, vb;
      if (sortCol === "name") {
        va = a.name; vb = b.name;
        const cmp = va.localeCompare(vb);
        return sortDir === "asc" ? cmp : -cmp;
      }
      if (sortCol === "cbbScore") {
        va = a.cbbScore ?? -1; vb = b.cbbScore ?? -1;
      } else if (sortCol === "maxPossible") {
        va = a.maxPossible ?? -1; vb = b.maxPossible ?? -1;
      } else if (sortCol === "cfbAllTime") {
        va = a.cfbAllTime; vb = b.cfbAllTime;
      } else if (sortCol === "cfb2025") {
        va = a.cfb2025; vb = b.cfb2025;
      } else {
        va = 0; vb = 0;
      }
      return sortDir === "desc" ? vb - va : va - vb;
    });

    // assign display ranks after sort
    let rank = 1;
    for (let i = 0; i < r.length; i++) {
      if (i > 0) {
        const prev = r[i - 1];
        const curr = r[i];
        const prevVal = prev[sortCol === "cfbAllTime" ? "cfbAllTime" : sortCol === "cfb2025" ? "cfb2025" : "cbbScore"];
        const currVal = curr[sortCol === "cfbAllTime" ? "cfbAllTime" : sortCol === "cfb2025" ? "cfb2025" : "cbbScore"];
        if (currVal !== prevVal) rank = i + 1;
      }
      r[i]._displayRank = rank;
    }
    return r;
  }, [rows, sortCol, sortDir]);

  const hasCBB = rows.some((r) => r.cbbScore !== null);

  const SORT_OPTIONS = [
    { col: "cbbScore", label: "CBB Score" },
    { col: "maxPossible", label: "Max Possible" },
    { col: "cfbAllTime", label: "CFB All-Time" },
    { col: "cfb2025", label: "CFB 2025" },
    { col: "name", label: "Name" },
  ];

  return (
    <div className="space-y-4">
      {/* sort controls */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">
          Sort:
        </span>
        {SORT_OPTIONS.map((opt) => (
          <SortButton
            key={opt.col}
            label={opt.label}
            column={opt.col}
            current={sortCol}
            direction={sortDir}
            onClick={handleSort}
          />
        ))}
      </div>

      {/* no CBB picks yet notice */}
      {!hasCBB && (
        <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
          <span>📋</span>
          <span>No brackets submitted yet — showing CFB all-time standings</span>
        </div>
      )}

      {/* table wrapper */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* desktop table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide w-12">
                  Rank
                </th>
                <th className="text-left px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  Competitor
                </th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  CBB Score
                </th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  Max Poss.
                </th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  CFB All-Time
                </th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  CFB 2025
                </th>
                <th className="text-left px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  Personality
                </th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">
                  Tiger?
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row, i) => {
                const medal = MEDAL_COLORS[row._displayRank];
                return (
                  <tr
                    key={row.name}
                    className={[
                      "border-b border-gray-100 transition-colors hover:bg-gray-50",
                      medal ? "bg-opacity-30" : "",
                    ].join(" ")}
                    style={medal ? { backgroundColor: medal.bg + "60" } : {}}
                  >
                    {/* rank */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center">
                        <RankDisplay rank={row._displayRank} />
                      </div>
                    </td>

                    {/* name + avatar */}
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar participant={row} />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900">{row.name}</span>
                            {row.crown && <span className="text-sm">👑</span>}
                          </div>
                          {row.tiebreaker != null && (
                            <div className="text-[11px] text-gray-400">
                              TB: {row.tiebreaker}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* cbb score */}
                    <td className="px-3 py-3.5 text-center">
                      {row.cbbScore != null ? (
                        <span className="font-black text-gray-900 text-base">
                          {row.cbbScore}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-sm">—</span>
                      )}
                    </td>

                    {/* max possible */}
                    <td className="px-3 py-3.5 text-center">
                      {row.maxPossible != null ? (
                        <span className="font-semibold text-gray-500">
                          {row.maxPossible}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-sm">—</span>
                      )}
                    </td>

                    {/* cfb all-time */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="font-bold text-gray-800">{row.cfbAllTime.toLocaleString()}</div>
                      <div className="text-[11px] text-gray-400">#{row.cfbRank}</div>
                    </td>

                    {/* cfb 2025 */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="font-bold text-gray-700">{row.cfb2025}</div>
                      <div className="text-[11px] text-gray-400">#{row.cfb2025Rank}</div>
                    </td>

                    {/* personality */}
                    <td className="px-3 py-3.5">
                      {row.profile?.type ? (
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"
                          style={(() => {
                            const s = profileStyle(row.profile.type);
                            return { backgroundColor: s.bg, color: s.text, borderColor: s.border };
                          })()}
                        >
                          {row.profile.type}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">Not submitted</span>
                      )}
                    </td>

                    {/* clemson loyalty */}
                    <td className="px-3 py-3.5 text-center">
                      {row.clemsonLoyalty != null ? (
                        <ClemsonBadge loyal={row.clemsonLoyalty.loyal} />
                      ) : (
                        <span className="text-gray-200 text-xs">?</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* mobile card list */}
        <div className="lg:hidden divide-y divide-gray-100">
          {sorted.map((row) => {
            const medal = MEDAL_COLORS[row._displayRank];
            return (
              <div
                key={row.name}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50"
                style={medal ? { backgroundColor: medal.bg + "50" } : {}}
              >
                <div className="w-7 flex items-center justify-center shrink-0">
                  <RankDisplay rank={row._displayRank} />
                </div>
                <Avatar participant={row} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-gray-900">{row.name}</span>
                    {row.crown && <span className="text-xs">👑</span>}
                    {row.clemsonLoyalty != null && (
                      <ClemsonBadge loyal={row.clemsonLoyalty.loyal} />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {row.profile?.type && (
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full border"
                        style={(() => {
                          const s = profileStyle(row.profile.type);
                          return { backgroundColor: s.bg, color: s.text, borderColor: s.border };
                        })()}
                      >
                        {row.profile.type}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      CFB All-Time: #{row.cfbRank} &bull; {row.cfbAllTime.toLocaleString()} pts
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {row.cbbScore != null ? (
                    <>
                      <div className="font-black text-gray-900 text-lg">{row.cbbScore}</div>
                      <div className="text-[11px] text-gray-400">CBB pts</div>
                    </>
                  ) : (
                    <div className="text-xs text-gray-400">No picks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
