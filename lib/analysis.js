// bracket analysis — personality profiles, clemson loyalty, win probability

import { TEAMS, REGIONS } from "./bracket-data.js";

// historical seed win rates by round (approximate, based on NCAA data since 1985)
// format: { seed: [r64%, r32%, s16%, e8%, ff%, champ%] }
export const HISTORICAL_SEED_WIN_RATES = {
  1: [0.99, 0.85, 0.71, 0.56, 0.28, 0.17],
  2: [0.94, 0.67, 0.47, 0.33, 0.17, 0.08],
  3: [0.85, 0.56, 0.36, 0.20, 0.09, 0.04],
  4: [0.79, 0.50, 0.28, 0.14, 0.06, 0.03],
  5: [0.64, 0.38, 0.18, 0.08, 0.03, 0.01],
  6: [0.63, 0.35, 0.16, 0.07, 0.03, 0.01],
  7: [0.61, 0.31, 0.13, 0.05, 0.02, 0.01],
  8: [0.48, 0.22, 0.09, 0.04, 0.02, 0.005],
  9: [0.52, 0.24, 0.10, 0.04, 0.02, 0.005],
  10: [0.39, 0.19, 0.08, 0.03, 0.01, 0.005],
  11: [0.37, 0.18, 0.07, 0.03, 0.01, 0.005],
  12: [0.36, 0.17, 0.06, 0.02, 0.01, 0.003],
  13: [0.21, 0.08, 0.03, 0.01, 0.004, 0.001],
  14: [0.15, 0.05, 0.02, 0.007, 0.002, 0.001],
  15: [0.06, 0.02, 0.006, 0.002, 0.001, 0.0003],
  16: [0.01, 0.003, 0.001, 0.0004, 0.0001, 0.00005],
};

// build a lookup from team name → seed across all regions
function buildSeedLookup() {
  const lookup = {};
  for (const region of REGIONS) {
    for (const team of TEAMS[region]) {
      lookup[team.name] = team.seed;
    }
  }
  return lookup;
}

const SEED_LOOKUP = buildSeedLookup();

// get the seed for a team name, returns null if not found
function getSeed(teamName) {
  return SEED_LOOKUP[teamName] ?? null;
}

// count how many upsets are in a set of picks (picked team has worse seed)
// only checks round of 64 matchups where we know both participants
function countUpsets(picks) {
  let upsets = 0;

  for (const region of REGIONS) {
    const teams = TEAMS[region];
    // round of 64 pairs: [0,1], [2,3], etc
    for (let i = 0; i < teams.length; i += 2) {
      const higher = teams[i]; // lower seed number = better team
      const lower = teams[i + 1];
      const gameId = `${region}-r0-g${i / 2}`;
      const picked = picks?.[gameId];

      if (picked === lower.name && lower.seed > higher.seed) {
        upsets++;
      }
    }
  }

  return upsets;
}

// calculate chalk score: 0 = full chaos, 100 = pure chalk
// based on how often they picked the lower-seeded (better) team
function calcChalkScore(picks) {
  let chalky = 0;
  let total = 0;

  for (const [gameId, picked] of Object.entries(picks ?? {})) {
    const seed = getSeed(picked);
    if (seed === null) continue;

    total++;
    // seeds 1-4 are chalk picks
    if (seed <= 4) chalky++;
  }

  if (total === 0) return 50;
  return Math.round((chalky / total) * 100);
}

// estimate win probability based on chalk vs upset picks
// uses historical seed win rates for the final four and championship
export function getWinProbability(picks) {
  if (!picks) return 0;

  // look at who they picked to win the championship
  const champion = picks?.["championship"];
  if (!champion) return 0;

  const seed = getSeed(champion);
  if (seed === null) return 0;

  // champ win rate for this seed (index 5 = championship round)
  const baseRate = HISTORICAL_SEED_WIN_RATES[seed]?.[5] ?? 0.01;

  // adjust based on number of upsets — more upsets = harder to achieve
  const upsets = countUpsets(picks);
  const upsetPenalty = Math.min(upsets * 0.015, 0.15);

  return Math.max(0.001, baseRate - upsetPenalty);
}

// clemson is seed 8 in the South, playing Iowa (seed 9) in round of 64
// game id: "South-r0-g2" (teams index 4=Clemson, 5=Iowa... actually index 4=Vanderbilt, 5=McNeese)
// checking the actual bracket: Clemson is index 4 (seed 8), Iowa is index 5 (seed 9) — game South-r0-g2
// wait — South teams: [Florida, Lehigh, Clemson, Iowa, Vanderbilt, McNeese, Nebraska, Troy, ...]
// Clemson is index 2 (seed 8), Iowa is index 3 (seed 9) → game South-r0-g1
const CLEMSON_GAME_ID = "South-r0-g1";
const CLEMSON_NAME = "Clemson";
const IOWA_NAME = "Iowa";

export function checkClemsonLoyalty(picks, participantName) {
  const r64pick = picks?.[CLEMSON_GAME_ID];
  const pickedClemson = r64pick === CLEMSON_NAME;

  // check how far they took clemson
  let howFar = null;
  if (pickedClemson) {
    // walk through subsequent rounds to see how deep they went
    const rounds = [
      { id: "South-r1-g0", label: "Round of 32" },
      { id: "South-r2-g0", label: "Sweet 16" },
      { id: "South-r3-g0", label: "Elite 8" },
      { id: "ff-g1", label: "Final Four" },
      { id: "championship", label: "Championship" },
    ];
    for (const { id, label } of rounds) {
      if (picks?.[id] === CLEMSON_NAME) {
        howFar = label;
      } else {
        break;
      }
    }
    if (!howFar) howFar = "Round of 64"; // they picked clemson to win round of 64 at least
  }

  // build shame/praise message
  let shameMessage = "";
  const displayName = participantName ?? "This person";

  if (!pickedClemson) {
    shameMessage = `🔥 ${displayName} turned their back on the Tigers. Traitor energy.`;
  } else if (howFar === "Championship") {
    shameMessage = `🏆 ${displayName} is riding Clemson ALL the way. Delusional loyalty. We respect it.`;
  } else if (howFar === "Final Four") {
    shameMessage = `💜 ${displayName} bleeds orange. Ride or die.`;
  } else if (howFar === "Elite 8") {
    shameMessage = `🐯 ${displayName} took Clemson to the Elite 8. Bold. Borderline irrational.`;
  } else if (howFar === "Sweet 16") {
    shameMessage = `🧡 ${displayName} took Clemson to the Sweet 16. Optimistic but we'll allow it.`;
  } else {
    shameMessage = `😐 ${displayName} picked Clemson to win one game. Fine. Barely counts.`;
  }

  return {
    loyal: pickedClemson,
    howFar,
    shameMessage,
  };
}

// return a personality profile based on bracket tendencies
export function getPersonalityProfile(picks, participantName) {
  const upsetCount = countUpsets(picks);
  const chalkScore = calcChalkScore(picks);
  const clemsonData = checkClemsonLoyalty(picks, participantName);

  // check if they have heavy ACC loyalty (Duke, UConn, Louisville, Miami, Clemson, NC)
  const accTeams = ["Duke", "UConn", "Louisville", "Miami", "Clemson", "North Carolina", "Virginia", "Notre Dame"];
  let accPicks = 0;
  for (const val of Object.values(picks ?? {})) {
    if (accTeams.includes(val)) accPicks++;
  }
  const conferenceLoyal = accPicks >= 8;

  // classify personality type
  let type, description;

  if (chalkScore >= 80) {
    type = "Chalk Walker";
    description = "Never met a 1-seed they didn't trust. Vegas loves you.";
  } else if (upsetCount >= 8) {
    type = "Chaos Agent";
    description = "Watching Gonzaga lose is your March tradition.";
  } else if (clemsonData.loyal && (clemsonData.howFar === "Final Four" || clemsonData.howFar === "Championship")) {
    type = "Homer";
    description = "Orange-tinted glasses, permanently affixed.";
  } else if (upsetCount >= 5 && chalkScore < 60) {
    type = "Cinderella Believer";
    description = "You've been burned before. You don't care. The glass slipper fits.";
  } else if (conferenceLoyal) {
    type = "Conference Loyalist";
    description = "You trust your conference over math. Respect.";
  } else {
    type = "Chalk Walker";
    description = "Steady. Boring. Probably right.";
  }

  return {
    type,
    description,
    chalkScore,
    upsetCount,
    clemsonLoyalty: clemsonData.loyal,
    clemsonRun: clemsonData.howFar,
    bracketTwin: null, // computed later once all picks are loaded
  };
}

// find the participant whose picks most closely match the given picks
// allPicks: { [name]: picks }
// targetName: name to exclude from comparison
export function findBracketTwin(picks, allPicks, targetName) {
  if (!picks || !allPicks) return null;

  let bestMatch = null;
  let bestCount = -1;

  for (const [name, otherPicks] of Object.entries(allPicks)) {
    if (name === targetName) continue;
    if (!otherPicks) continue;

    let matches = 0;
    for (const [gameId, picked] of Object.entries(picks)) {
      if (otherPicks[gameId] === picked) matches++;
    }

    if (matches > bestCount) {
      bestCount = matches;
      bestMatch = name;
    }
  }

  return bestMatch;
}
