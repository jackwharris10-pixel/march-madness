"use client";

import { TEAMS, ROUND_64_PAIRS } from "@/lib/bracket-data";

// ─── seed badge ───────────────────────────────────────────────────────────────
function getSeedBadgeClass(seed) {
  if (seed <= 4) return "bg-gray-800 text-white";
  if (seed <= 8) return "bg-gray-500 text-white";
  if (seed <= 12) return "bg-gray-300 text-gray-800";
  return "bg-gray-100 text-gray-600";
}

// ─── single team slot ─────────────────────────────────────────────────────────
function TeamSlot({ team, isSelected, isCorrect, isEliminated, onClick }) {
  if (!team) {
    return (
      <div className="flex items-center gap-2 px-2 py-[5px] min-h-[28px]">
        <span className="text-[10px] text-gray-300 italic">TBD</span>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className={[
        "flex items-center gap-1.5 px-2 py-[5px] cursor-pointer select-none min-h-[28px]",
        "transition-all duration-150",
        isEliminated ? "opacity-40" : "hover:bg-gray-50 active:bg-orange-50",
        isSelected ? "bg-orange-50" : "",
      ].filter(Boolean).join(" ")}
    >
      <span className={`text-[9px] font-bold w-[18px] h-[18px] flex items-center justify-center rounded-sm flex-shrink-0 ${getSeedBadgeClass(team.seed)}`}>
        {team.seed}
      </span>
      <span className={[
        "text-[11px] font-medium leading-tight truncate max-w-[100px]",
        isEliminated ? "line-through text-gray-400" : "text-gray-800",
        isSelected ? "text-clemson-orange font-semibold" : "",
      ].filter(Boolean).join(" ")}>
        {team.name}
      </span>
      {isCorrect && (
        <span className="ml-auto flex-shrink-0 text-green-500 text-[10px] font-bold">✓</span>
      )}
    </div>
  );
}

// ─── matchup card ─────────────────────────────────────────────────────────────
function MatchupCard({ topTeam, bottomTeam, pickedWinner, actualWinner, onPick, gameId }) {
  function slot(team) {
    if (!team) return <TeamSlot />;
    const isSelected = pickedWinner === team.name;
    const isCorrect = actualWinner != null && actualWinner === team.name && isSelected;
    const isEliminated = actualWinner != null && actualWinner !== team.name;
    return (
      <TeamSlot
        team={team}
        isSelected={isSelected}
        isCorrect={isCorrect}
        isEliminated={isEliminated}
        onClick={() => onPick?.(gameId, team)}
      />
    );
  }

  return (
    <div className={[
      "flex flex-col rounded-lg bg-white border shadow-sm overflow-hidden",
      "transition-all duration-200",
      pickedWinner ? "border-clemson-orange/40 shadow-orange-50" : "border-gray-200",
    ].join(" ")}>
      <div className="border-b border-gray-100">{slot(topTeam)}</div>
      {slot(bottomTeam)}
    </div>
  );
}

// ─── layout constants ─────────────────────────────────────────────────────────
const SLOT_H = 28;             // px per team row
const CARD_H = SLOT_H * 2 + 1; // ~57px per matchup (2 rows + 1px border)
const CARD_GAP = 8;            // extra vertical gap between R64 cards
const COL_W = 148;             // px wide per round column
const CONN_W = 20;             // px wide for horizontal connector

// compute top-offsets for each matchup in each round
// R64: evenly spaced; each subsequent round centers between its two feeders
function buildOffsets(numRounds = 4, numR64Games = 8) {
  const offsets = [];
  // round 0: even spacing
  const r0 = Array.from({ length: numR64Games }, (_, i) => i * (CARD_H + CARD_GAP));
  offsets.push(r0);
  for (let r = 1; r < numRounds; r++) {
    const prev = offsets[r - 1];
    const cur = [];
    for (let i = 0; i < prev.length; i += 2) {
      // center between the two feeders' card centers
      const topCenter = prev[i] + CARD_H / 2;
      const botCenter = prev[i + 1] + CARD_H / 2;
      // place this card so its center is at the midpoint
      cur.push((topCenter + botCenter) / 2 - CARD_H / 2);
    }
    offsets.push(cur);
  }
  return offsets;
}

const OFFSETS = buildOffsets(4, 8);
const CONTAINER_H = OFFSETS[0][OFFSETS[0].length - 1] + CARD_H + 4;
const CONTAINER_W = (COL_W + CONN_W) * 4 - CONN_W;

// ─── BracketRegion ────────────────────────────────────────────────────────────

export default function BracketRegion({
  region,
  teams,
  picks = {},
  results = {},
  onPick,
  // "left": R64 on left, E8 on right. "right": E8 on left, R64 on right (mirrored)
  direction = "left",
}) {
  const regionTeams = teams || TEAMS[region] || [];

  // helper: get winner for a game (results override picks)
  function getWinner(roundIdx, gameIdx) {
    const gameId = `${region}-r${roundIdx}-g${gameIdx}`;
    if (results[gameId]) return results[gameId];
    const roundPicks = picks[`round${roundIdx + 1}`] || [];
    return roundPicks[gameIdx] || null;
  }

  // resolve a team name to its team object
  function resolveTeam(name) {
    if (!name) return null;
    return regionTeams.find((t) => t.name === name) || null;
  }

  // build all 4 rounds of matchup data
  // round 0: ROUND_64_PAIRS -> 8 matchups
  const round0 = ROUND_64_PAIRS.map((pair, idx) => ({
    gameId: `${region}-r0-g${idx}`,
    topTeam: regionTeams[pair[0]] || null,
    bottomTeam: regionTeams[pair[1]] || null,
    pickedWinner: getWinner(0, idx),
    actualWinner: results[`${region}-r0-g${idx}`] || null,
  }));

  // subsequent rounds derive their teams from previous round winners
  function buildRound(roundIdx, prevRound) {
    return Array.from({ length: prevRound.length / 2 }, (_, i) => {
      const a = prevRound[i * 2];
      const b = prevRound[i * 2 + 1];
      const gameId = `${region}-r${roundIdx}-g${i}`;
      return {
        gameId,
        topTeam: resolveTeam(a.pickedWinner),
        bottomTeam: resolveTeam(b.pickedWinner),
        pickedWinner: getWinner(roundIdx, i),
        actualWinner: results[gameId] || null,
      };
    });
  }

  const round1 = buildRound(1, round0);
  const round2 = buildRound(2, round1);
  const round3 = buildRound(3, round2);

  // for rendering: allRounds[0] = R64 (8 games), [3] = E8 (1 game)
  const allRounds = [round0, round1, round2, round3];
  const roundLabels = ["R64", "R32", "S16", "E8"];

  // for rendering we always lay out columns left-to-right in the DOM
  // "left" direction: col0=R64, col1=R32, col2=S16, col3=E8  (bracket opens left)
  // "right" direction: col0=E8, col1=S16, col2=R32, col3=R64 (bracket opens right)
  // in both cases, the "source" round (many games) emits connectors toward the "sink" (fewer games)
  //
  // for "left": games advance right (col increases), connector exits right edge of card
  // for "right": games advance left (col decreases), connector exits left edge of card
  //   — which means the R64 column (col3) emits connectors leftward toward R32 (col2), etc.

  const orderedRounds = direction === "left" ? allRounds : [...allRounds].reverse();
  const orderedOffsets = direction === "left" ? OFFSETS : [...OFFSETS].reverse();
  const orderedLabels = direction === "left" ? roundLabels : [...roundLabels].reverse();

  // for connectors: "parent" (fewer games) column index is always colIdx+1 for "left",
  // and colIdx-1 for "right". We emit connectors FROM the source round (more games) toward parent.
  // In both cases the source round is everything EXCEPT the sink:
  //   "left": sink = colIdx === 3 (E8)
  //   "right": sink = colIdx === 0 (E8)
  const sinkColIdx = direction === "left" ? orderedRounds.length - 1 : 0;

  // build flat list of elements to render (cards + connectors)
  const elements = [];

  orderedRounds.forEach((round, colIdx) => {
    const offsets_ = orderedOffsets[colIdx];
    const isSink = colIdx === sinkColIdx;

    // connector direction
    const connRight = direction === "left"; // true = connector exits right edge; false = left edge
    // parent column (where winners advance to)
    const parentColIdx = direction === "left" ? colIdx + 1 : colIdx - 1;
    const parentOffsets = !isSink ? orderedOffsets[parentColIdx] : null;

    round.forEach((game, gameIdx) => {
      const top = offsets_[gameIdx];
      const left = colIdx * (COL_W + CONN_W);
      const myCenterY = top + CARD_H / 2;

      // card
      elements.push(
        <div
          key={`card-${game.gameId}`}
          className="absolute"
          style={{ top: `${top}px`, left: `${left}px`, width: `${COL_W}px` }}
        >
          <MatchupCard
            topTeam={game.topTeam}
            bottomTeam={game.bottomTeam}
            pickedWinner={game.pickedWinner}
            actualWinner={game.actualWinner}
            gameId={game.gameId}
            onPick={onPick}
          />
        </div>
      );

      // connectors only for non-sink columns
      if (!isSink) {
        // horizontal connector: exits the card edge and travels toward parent column
        const hConnLeft = connRight ? left + COL_W : left - CONN_W;

        elements.push(
          <div
            key={`h-conn-${game.gameId}`}
            className="absolute bg-gray-200"
            style={{
              top: Math.round(myCenterY),
              left: hConnLeft,
              width: CONN_W,
              height: 1,
            }}
          />
        );

        // vertical connector: drawn only for the top game of each pair (gameIdx even)
        // spans from this game's center Y to the partner game's center Y
        if (gameIdx % 2 === 0 && parentOffsets) {
          const partnerTop = offsets_[gameIdx + 1];
          if (partnerTop !== undefined) {
            const partnerCenterY = partnerTop + CARD_H / 2;
            // vertical bar sits at the far end of the horizontal connector (junction point)
            // for "left": right end of h-connector = left + COL_W + CONN_W - 1
            // for "right": left end of h-connector = left - CONN_W
            const vConnLeft = connRight
              ? left + COL_W + CONN_W - 1
              : left - CONN_W;
            const vTop = Math.round(Math.min(myCenterY, partnerCenterY));
            const vHeight = Math.round(Math.abs(partnerCenterY - myCenterY));

            elements.push(
              <div
                key={`v-conn-${game.gameId}`}
                className="absolute bg-gray-200"
                style={{
                  top: vTop,
                  left: vConnLeft,
                  width: 1,
                  height: vHeight,
                }}
              />
            );
          }
        }
      }
    });
  });

  return (
    <div className="flex flex-col flex-shrink-0">
      {/* region header */}
      <div className="mb-2 flex items-center gap-2">
        <div className="w-1 h-5 rounded-full bg-clemson-purple flex-shrink-0" />
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">{region}</h3>
        <span className="text-xs text-gray-400 font-medium">Region</span>
      </div>

      {/* round labels */}
      <div className="flex mb-2" style={{ gap: `${CONN_W}px`, width: `${CONTAINER_W}px` }}>
        {orderedLabels.map((label, i) => (
          <div
            key={i}
            className="text-center text-[9px] font-semibold text-gray-400 uppercase tracking-wider"
            style={{ width: `${COL_W}px`, flexShrink: 0 }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* bracket body */}
      <div
        className="relative"
        style={{ height: `${CONTAINER_H}px`, width: `${CONTAINER_W}px` }}
      >
        {elements}
      </div>
    </div>
  );
}
