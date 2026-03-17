"use client";

import { useState } from "react";
import { TEAMS, REGIONS, ROUND_NAMES, POINTS_PER_ROUND } from "@/lib/bracket-data";
import BracketRegion from "./BracketRegion";

// ─── seed badge helper (shared with region) ──────────────────────────────────
function getSeedBadgeClass(seed) {
  if (!seed) return "bg-gray-200 text-gray-500";
  if (seed <= 4) return "bg-gray-800 text-white";
  if (seed <= 8) return "bg-gray-500 text-white";
  if (seed <= 12) return "bg-gray-300 text-gray-800";
  return "bg-gray-100 text-gray-600";
}

// ─── a single final-four / championship slot ─────────────────────────────────
function FFSlot({ team, isSelected, isCorrect, isEliminated, onClick, label }) {
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className={[
        "flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-150 min-w-[160px]",
        onClick ? "cursor-pointer hover:shadow-md" : "",
        isSelected ? "bg-orange-50 border-clemson-orange ring-2 ring-clemson-orange shadow-orange-100" : "bg-white border-gray-200",
        isEliminated ? "opacity-40" : "",
      ].filter(Boolean).join(" ")}
    >
      {team ? (
        <>
          <span className={`text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-sm flex-shrink-0 ${getSeedBadgeClass(team.seed)}`}>
            {team.seed}
          </span>
          <span className={[
            "text-sm font-semibold truncate",
            isEliminated ? "line-through text-gray-400" : "text-gray-800",
            isSelected ? "text-clemson-orange" : "",
          ].filter(Boolean).join(" ")}>
            {team.name}
          </span>
          {isCorrect && <span className="ml-auto text-green-500 text-xs font-bold">✓</span>}
        </>
      ) : (
        <span className="text-xs text-gray-300 italic">{label || "TBD"}</span>
      )}
    </div>
  );
}

// ─── final four matchup ───────────────────────────────────────────────────────
function FFMatchup({ topTeam, bottomTeam, pickedWinner, actualWinner, onPick, matchupKey, label }) {
  function getTeamObj(name) {
    if (!name) return null;
    for (const region of REGIONS) {
      const found = TEAMS[region].find((t) => t.name === name);
      if (found) return found;
    }
    return { name, seed: "?" };
  }

  const top = topTeam ? getTeamObj(topTeam) : null;
  const bottom = bottomTeam ? getTeamObj(bottomTeam) : null;

  return (
    <div className="flex flex-col gap-0.5">
      {label && (
        <div className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider text-center mb-1">
          {label}
        </div>
      )}
      <div className={[
        "flex flex-col rounded-xl bg-white border shadow-sm overflow-hidden",
        pickedWinner ? "border-clemson-orange/30" : "border-gray-200",
      ].join(" ")}>
        <div className="border-b border-gray-100">
          <FFSlot
            team={top}
            isSelected={pickedWinner === top?.name}
            isCorrect={actualWinner != null && actualWinner === top?.name && pickedWinner === top?.name}
            isEliminated={actualWinner != null && actualWinner !== top?.name}
            onClick={top ? () => onPick?.(matchupKey, top) : undefined}
          />
        </div>
        <FFSlot
          team={bottom}
          isSelected={pickedWinner === bottom?.name}
          isCorrect={actualWinner != null && actualWinner === bottom?.name && pickedWinner === bottom?.name}
          isEliminated={actualWinner != null && actualWinner !== bottom?.name}
          onClick={bottom ? () => onPick?.(matchupKey, bottom) : undefined}
        />
      </div>
    </div>
  );
}

// ─── championship display ─────────────────────────────────────────────────────
function Championship({ team1, team2, pickedWinner, actualWinner, onPick, tiebreaker, onTiebreakerChange, isLocked }) {
  function getTeamObj(name) {
    if (!name) return null;
    for (const region of REGIONS) {
      const found = TEAMS[region].find((t) => t.name === name);
      if (found) return found;
    }
    return { name, seed: "?" };
  }

  const t1 = team1 ? getTeamObj(team1) : null;
  const t2 = team2 ? getTeamObj(team2) : null;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-[10px] font-bold text-clemson-purple uppercase tracking-widest">
        Championship
      </div>
      <div className={[
        "flex flex-col rounded-xl border-2 shadow-lg overflow-hidden",
        pickedWinner ? "border-clemson-orange" : "border-clemson-purple/30",
        "bg-white min-w-[170px]",
      ].join(" ")}>
        <div className="border-b border-gray-100">
          <FFSlot
            team={t1}
            isSelected={pickedWinner === t1?.name}
            isCorrect={actualWinner != null && actualWinner === t1?.name && pickedWinner === t1?.name}
            isEliminated={actualWinner != null && actualWinner !== t1?.name}
            onClick={t1 && !isLocked ? () => onPick?.("championship", t1) : undefined}
          />
        </div>
        <FFSlot
          team={t2}
          isSelected={pickedWinner === t2?.name}
          isCorrect={actualWinner != null && actualWinner === t2?.name && pickedWinner === t2?.name}
          isEliminated={actualWinner != null && actualWinner !== t2?.name}
          onClick={t2 && !isLocked ? () => onPick?.("championship", t2) : undefined}
        />
      </div>

      {/* tiebreaker */}
      <div className="flex flex-col items-center gap-1.5 mt-1">
        <label className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
          Tiebreaker — Total Points
        </label>
        <input
          type="number"
          min={0}
          max={500}
          placeholder="e.g. 145"
          value={tiebreaker ?? ""}
          onChange={(e) => onTiebreakerChange?.(e.target.value ? parseInt(e.target.value, 10) : null)}
          disabled={isLocked}
          className={[
            "w-24 text-center text-lg font-bold border-2 rounded-lg py-1.5 outline-none",
            "transition-all duration-150",
            isLocked
              ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
              : "border-clemson-purple/30 focus:border-clemson-purple text-clemson-purple",
          ].join(" ")}
        />
      </div>
    </div>
  );
}

// ─── main Bracket component ───────────────────────────────────────────────────

export default function Bracket({ picks = {}, results = {}, onPick, onSubmit, currentUser, isLocked = false }) {
  const [tiebreaker, setTiebreaker] = useState(picks.tiebreaker ?? null);

  // derive final-four participants from regional picks
  function getRegionalChamp(region) {
    // first check results
    const resultKey = `${region}-r3-g0`;
    if (results[resultKey]) return results[resultKey];
    // then picks
    const regionPicks = picks[region] || {};
    const e8 = regionPicks.round4 || regionPicks[3] || [];
    return e8[0] || null;
  }

  const eastChamp = getRegionalChamp("East");
  const westChamp = getRegionalChamp("West");
  const midwestChamp = getRegionalChamp("Midwest");
  const southChamp = getRegionalChamp("South");

  const ffPicks = picks.finalFour || {};

  // semi1 = East vs West
  const semi1Winner = results["ff-g0"] || ffPicks.semi1 || null;
  // semi2 = Midwest vs South
  const semi2Winner = results["ff-g1"] || ffPicks.semi2 || null;
  const champWinner = results["championship"] || ffPicks.championship || null;

  function handleRegionPick(gameId, team) {
    if (isLocked) return;
    // parse gameId: "{region}-r{round}-g{game}"
    const parts = gameId.split("-");
    const region = parts[0];
    const roundIdx = parseInt(parts[1].slice(1), 10);
    const gameIdx = parseInt(parts[2].slice(1), 10);

    onPick?.({
      type: "regional",
      region,
      roundIdx,
      gameIdx,
      winner: team.name,
    });
  }

  function handleFFPick(matchupKey, team) {
    if (isLocked) return;
    onPick?.({
      type: "finalFour",
      matchupKey,
      winner: team.name,
    });
  }

  function handleSubmit() {
    onSubmit?.({ ...picks, tiebreaker });
  }

  // count filled picks
  function countPicks() {
    let count = 0;
    for (const region of REGIONS) {
      const rp = picks[region] || {};
      count += (rp.round1 || []).filter(Boolean).length;
      count += (rp.round2 || []).filter(Boolean).length;
      count += (rp.round3 || []).filter(Boolean).length;
      count += (rp.round4 || []).filter(Boolean).length;
    }
    const ff = picks.finalFour || {};
    if (ff.semi1) count++;
    if (ff.semi2) count++;
    if (ff.championship) count++;
    return count;
  }

  const TOTAL_PICKS = 63;
  const filledCount = countPicks();
  const pct = Math.round((filledCount / TOTAL_PICKS) * 100);

  return (
    <div className="flex flex-col gap-6">
      {/* bracket body */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-0 min-w-max">

          {/* ─── LEFT SIDE: East + Midwest stacked ─── */}
          <div className="flex flex-col gap-8">
            <BracketRegion
              region="East"
              teams={TEAMS.East}
              picks={picks.East || {}}
              results={results}
              onPick={handleRegionPick}
              direction="left"
            />
            <BracketRegion
              region="Midwest"
              teams={TEAMS.Midwest}
              picks={picks.Midwest || {}}
              results={results}
              onPick={handleRegionPick}
              direction="left"
            />
          </div>

          {/* ─── CENTER: Final Four + Championship ─── */}
          <div className="flex flex-col items-center justify-center px-8 gap-6 min-w-[220px]">
            <div className="text-[10px] font-bold text-clemson-orange uppercase tracking-widest mb-1">
              Final Four
            </div>

            <FFMatchup
              topTeam={eastChamp}
              bottomTeam={westChamp}
              pickedWinner={semi1Winner}
              actualWinner={results["ff-g0"] || null}
              onPick={isLocked ? undefined : handleFFPick}
              matchupKey="semi1"
              label="East vs West"
            />

            {/* championship in the very center */}
            <Championship
              team1={semi1Winner}
              team2={semi2Winner}
              pickedWinner={champWinner}
              actualWinner={results["championship"] || null}
              onPick={handleFFPick}
              tiebreaker={tiebreaker}
              onTiebreakerChange={setTiebreaker}
              isLocked={isLocked}
            />

            <FFMatchup
              topTeam={midwestChamp}
              bottomTeam={southChamp}
              pickedWinner={semi2Winner}
              actualWinner={results["ff-g1"] || null}
              onPick={isLocked ? undefined : handleFFPick}
              matchupKey="semi2"
              label="Midwest vs South"
            />
          </div>

          {/* ─── RIGHT SIDE: West + South stacked ─── */}
          <div className="flex flex-col gap-8">
            <BracketRegion
              region="West"
              teams={TEAMS.West}
              picks={picks.West || {}}
              results={results}
              onPick={handleRegionPick}
              direction="right"
            />
            <BracketRegion
              region="South"
              teams={TEAMS.South}
              picks={picks.South || {}}
              results={results}
              onPick={handleRegionPick}
              direction="right"
            />
          </div>

        </div>
      </div>

      {/* ─── progress bar + submit ─────────────────────────────────────────── */}
      {!isLocked && (
        <div className="flex flex-col items-center gap-4 py-4 border-t border-gray-100">
          {/* progress */}
          <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
            <div className="flex justify-between w-full text-xs text-gray-500">
              <span>{filledCount} of {TOTAL_PICKS} picks filled</span>
              <span>{pct}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-clemson-orange rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* submit */}
          <button
            onClick={handleSubmit}
            disabled={filledCount < TOTAL_PICKS || tiebreaker == null}
            className={[
              "px-8 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-200",
              filledCount === TOTAL_PICKS && tiebreaker != null
                ? "bg-clemson-orange text-white shadow-lg shadow-orange-200 hover:bg-orange-500 hover:shadow-orange-300 active:scale-95"
                : "bg-gray-100 text-gray-400 cursor-not-allowed",
            ].join(" ")}
          >
            {filledCount < TOTAL_PICKS
              ? `Fill all ${TOTAL_PICKS - filledCount} remaining picks`
              : tiebreaker == null
              ? "Enter tiebreaker to submit"
              : "Submit My Bracket"}
          </button>

          {filledCount === TOTAL_PICKS && tiebreaker != null && (
            <p className="text-xs text-gray-400">
              Picks lock at tipoff — Thursday, March 19
            </p>
          )}
        </div>
      )}

      {isLocked && (
        <div className="flex justify-center py-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            Bracket locked — picks are read-only
          </div>
        </div>
      )}
    </div>
  );
}
