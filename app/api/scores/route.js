// api route: GET /api/scores
// fetches live scores from odds api, merges with stored results

import { NextResponse } from "next/server";
import { getResults, saveResults } from "../../../lib/storage.js";
import { getCompletedScores, getBracketResults } from "../../../lib/odds-api.js";
import { TEAMS, REGIONS } from "../../../lib/bracket-data.js";

// build a flat list of all bracket teams for name matching
function getAllBracketTeams() {
  const teams = [];
  for (const region of REGIONS) {
    for (const team of TEAMS[region]) {
      teams.push(team);
    }
  }
  return teams;
}

// GET /api/scores — return current bracket state with live scores merged in
export async function GET() {
  // load manually stored results (admin-entered or previously fetched)
  const storedResults = getResults();

  // fetch live scores from odds api
  const bracketTeams = getAllBracketTeams();
  let liveResults = {};
  let completedScores = [];

  try {
    [liveResults, completedScores] = await Promise.all([
      getBracketResults(bracketTeams),
      getCompletedScores(),
    ]);
  } catch (err) {
    console.error("Odds API fetch failed:", err?.message);
    // fall through with empty live data — stored results still returned
  }

  // merge: stored results take precedence over live (admin can override)
  const merged = {
    ...liveResults,
    ...storedResults,
  };

  return NextResponse.json({
    data: {
      results: merged,
      completedScores,
      lastUpdated: new Date().toISOString(),
    },
  });
}
