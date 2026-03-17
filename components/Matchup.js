"use client";

import TeamLogo from "./TeamLogo";
import { ROUND_NAMES } from "@/lib/bracket-data";

export default function Matchup({
  team1,
  team2,
  selectedWinner,
  actualWinner,
  onPick,
  round,
  gameId,
  // which side the connector extends toward (for bracket layout)
  connectorSide = "right",
  // whether this matchup is a "stub" waiting for teams to advance into it
  isPending = false,
}) {
  // a team slot in this matchup — null if team hasn't advanced yet
  function renderSlot(team, isTop) {
    if (!team) {
      return (
        <div className="flex items-center gap-2 px-2.5 py-1.5">
          <span className="text-xs text-gray-300 italic">TBD</span>
        </div>
      );
    }

    const isSelected = selectedWinner === team.name;
    const isCorrect = actualWinner != null && actualWinner === team.name && isSelected;
    const isEliminated =
      actualWinner != null && actualWinner !== team.name;

    return (
      <TeamLogo
        seed={team.seed}
        name={team.name}
        isSelected={isSelected}
        isCorrect={isCorrect}
        isEliminated={isEliminated}
        onClick={() => team && onPick?.(gameId, team)}
      />
    );
  }

  const hasResult = actualWinner != null;
  const hasSelection = selectedWinner != null;

  return (
    <div className="relative flex items-stretch">
      {/* matchup card */}
      <div className={[
        "flex flex-col rounded-lg bg-white shadow-sm border",
        "transition-all duration-200 min-w-[160px] w-[160px]",
        hasResult ? "border-gray-200" : hasSelection ? "border-clemson-orange/30" : "border-gray-200",
      ].join(" ")}>
        {/* top team */}
        <div className="border-b border-gray-100">
          {renderSlot(team1, true)}
        </div>

        {/* bottom team */}
        {renderSlot(team2, false)}
      </div>

      {/* connector line — horizontal bar extending right (or left) */}
      {connectorSide === "right" && (
        <div className="absolute right-0 top-1/2 translate-x-full -translate-y-px w-4 h-px bg-gray-300" />
      )}
      {connectorSide === "left" && (
        <div className="absolute left-0 top-1/2 -translate-x-full -translate-y-px w-4 h-px bg-gray-300" />
      )}
    </div>
  );
}
