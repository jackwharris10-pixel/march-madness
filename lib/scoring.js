// scoring logic for the march madness bracket pool

import { ROUND_NAMES } from "./bracket-data.js";

// points awarded per correct pick in each round (index = round number)
export const POINTS_PER_ROUND = [1, 2, 4, 8, 16, 32];

// total possible points across all 63 games
export const MAX_SCORE = 192;

// determine which round a game belongs to based on its game id
// game id format: "{region}-r{round}-g{game}", "ff-g{n}", or "championship"
export function getRoundForGame(gameId) {
  if (gameId === "championship") return 5;
  if (gameId?.startsWith("ff-")) return 4;

  // parse the round number from regional game ids like "East-r2-g0"
  const match = gameId?.match(/-r(\d+)-/);
  if (match) return parseInt(match[1], 10);

  return 0;
}

// get the display name for a round by index
export function getRoundName(roundIndex) {
  return ROUND_NAMES[roundIndex] ?? `Round ${roundIndex}`;
}

// calculate a user's current score given their picks and actual results
// picks: { [gameId]: teamName }
// results: { [gameId]: teamName } — only includes completed games
export function calculateScore(picks, results) {
  if (!picks || !results) return 0;

  let total = 0;

  for (const [gameId, winner] of Object.entries(results)) {
    const picked = picks[gameId];
    if (picked && picked === winner) {
      const round = getRoundForGame(gameId);
      total += POINTS_PER_ROUND[round] ?? 0;
    }
  }

  return total;
}

// calculate the maximum points a user can still earn given current state
// picks: user's full bracket picks
// results: completed game results so far
// remaining: set of game ids not yet played (if omitted, inferred from results)
export function calculateMaxPossible(picks, results) {
  if (!picks) return 0;

  let maxAdditional = 0;
  const completedGames = new Set(Object.keys(results ?? {}));

  for (const [gameId, picked] of Object.entries(picks)) {
    // skip games already completed
    if (completedGames.has(gameId)) {
      // only count it if they got it right
      const actualWinner = results[gameId];
      if (picked === actualWinner) {
        const round = getRoundForGame(gameId);
        maxAdditional += POINTS_PER_ROUND[round] ?? 0;
      }
      continue;
    }

    // for future games, check if the picked team is still alive
    // a team is still alive if they won all their completed games
    // simple heuristic: if the picked team lost any completed game, they're eliminated
    const teamEliminated = Object.entries(results ?? {}).some(
      ([, winner]) => {
        // if the game had this team and they didn't win, they lost
        // we can't easily check who the loser was without the full bracket tree
        // instead we check: does any result show another team beating them
        // this is handled at the API layer with full bracket state
        return false; // placeholder — full elimination check done in leaderboard route
      }
    );

    if (!teamEliminated) {
      const round = getRoundForGame(gameId);
      maxAdditional += POINTS_PER_ROUND[round] ?? 0;
    }
  }

  return maxAdditional;
}

// simpler max possible: current score + points for all remaining picks
// assumes all remaining picked teams are still alive (caller validates elimination)
export function calculateMaxPossibleSimple(picks, results) {
  if (!picks) return 0;

  const currentScore = calculateScore(picks, results);
  const completedGames = new Set(Object.keys(results ?? {}));

  let futurePoints = 0;
  for (const [gameId] of Object.entries(picks)) {
    if (!completedGames.has(gameId)) {
      const round = getRoundForGame(gameId);
      futurePoints += POINTS_PER_ROUND[round] ?? 0;
    }
  }

  return currentScore + futurePoints;
}

// build a breakdown of score by round
export function getScoreBreakdown(picks, results) {
  const breakdown = ROUND_NAMES.map((name, i) => ({
    round: name,
    roundIndex: i,
    correct: 0,
    possible: 0,
    pointsPerWin: POINTS_PER_ROUND[i],
    earned: 0,
  }));

  if (!picks || !results) return breakdown;

  for (const [gameId, winner] of Object.entries(results)) {
    const round = getRoundForGame(gameId);
    const picked = picks[gameId];
    if (picked === winner) {
      breakdown[round].correct += 1;
      breakdown[round].earned += POINTS_PER_ROUND[round] ?? 0;
    }
    breakdown[round].possible += 1;
  }

  return breakdown;
}
