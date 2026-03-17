// api route: GET /api/leaderboard
// calculates standings for all participants with submitted picks

import { NextResponse } from "next/server";
import { getAllPicks, getResults } from "../../../lib/storage.js";
import { calculateScore, calculateMaxPossibleSimple } from "../../../lib/scoring.js";
import { getPersonalityProfile, checkClemsonLoyalty, findBracketTwin } from "../../../lib/analysis.js";
import { PARTICIPANTS } from "../../../lib/participants.js";

// GET /api/leaderboard — sorted standings with scores, profiles, and clemson loyalty
export async function GET() {
  const allPicksData = getAllPicks();
  const results = getResults();

  // build picks map: { name → picks object }
  const picksMap = {};
  for (const [name, entry] of Object.entries(allPicksData)) {
    picksMap[name] = entry?.picks ?? {};
  }

  // compute standings for each participant who has submitted
  const standings = [];

  for (const participant of PARTICIPANTS) {
    const { name } = participant;
    const entry = allPicksData[name];

    // skip participants who haven't submitted
    if (!entry?.picks) continue;

    const picks = entry.picks;

    // calculate score and max possible
    const score = calculateScore(picks, results);
    const maxPossible = calculateMaxPossibleSimple(picks, results);

    // get personality profile and clemson loyalty
    const profile = getPersonalityProfile(picks, name);
    const clemsonLoyalty = checkClemsonLoyalty(picks, name);

    // find bracket twin across all submitted picks
    const bracketTwin = findBracketTwin(picks, picksMap, name);

    standings.push({
      name,
      initials: participant.initials,
      color: participant.color,
      crown: participant.crown ?? false,
      score,
      maxPossible,
      rank: 0, // assigned after sort
      tiebreaker: entry.tiebreaker ?? null,
      submittedAt: entry.submittedAt,
      profile: {
        ...profile,
        bracketTwin,
      },
      clemsonLoyalty,
      // cfb historical context
      cfbAllTime: participant.cfbAllTime,
      cfbRank: participant.cfbRank,
      cfb2025: participant.cfb2025,
      cfb2025Rank: participant.cfb2025Rank,
    });
  }

  // sort by score descending, then max possible descending, then tiebreaker ascending
  standings.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.maxPossible !== a.maxPossible) return b.maxPossible - a.maxPossible;
    // tiebreaker: closest to actual final score (lower absolute diff wins)
    const aTb = a.tiebreaker ?? 999;
    const bTb = b.tiebreaker ?? 999;
    return aTb - bTb; // if no actual final score to compare, just sort ascending
  });

  // assign ranks (ties share rank)
  let currentRank = 1;
  for (let i = 0; i < standings.length; i++) {
    if (i > 0 && standings[i].score !== standings[i - 1].score) {
      currentRank = i + 1;
    }
    standings[i].rank = currentRank;
  }

  return NextResponse.json({
    data: standings,
    total: standings.length,
    lastUpdated: new Date().toISOString(),
  });
}
