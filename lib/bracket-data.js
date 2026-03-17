// 2026 NCAA tournament bracket data

export const REGIONS = ["East", "West", "Midwest", "South"];

export const TEAMS = {
  East: [
    { seed: 1, name: "Duke" },
    { seed: 16, name: "Siena" },
    { seed: 8, name: "Ohio State" },
    { seed: 9, name: "TCU" },
    { seed: 5, name: "St. John's" },
    { seed: 12, name: "Northern Iowa" },
    { seed: 4, name: "Kansas" },
    { seed: 13, name: "Cal Baptist" },
    { seed: 6, name: "Louisville" },
    { seed: 11, name: "South Florida" },
    { seed: 3, name: "Michigan State" },
    { seed: 14, name: "North Dakota State" },
    { seed: 7, name: "UCLA" },
    { seed: 10, name: "UCF" },
    { seed: 2, name: "UConn" },
    { seed: 15, name: "Furman" },
  ],
  West: [
    { seed: 1, name: "Arizona" },
    { seed: 16, name: "LIU" },
    { seed: 8, name: "Villanova" },
    { seed: 9, name: "Utah State" },
    { seed: 5, name: "Wisconsin" },
    { seed: 12, name: "High Point" },
    { seed: 4, name: "Arkansas" },
    { seed: 13, name: "Hawaii" },
    { seed: 6, name: "BYU" },
    { seed: 11, name: "Texas" },
    { seed: 3, name: "Gonzaga" },
    { seed: 14, name: "Kennesaw State" },
    { seed: 7, name: "Miami" },
    { seed: 10, name: "Missouri" },
    { seed: 2, name: "Purdue" },
    { seed: 15, name: "Queens" },
  ],
  Midwest: [
    { seed: 1, name: "Michigan" },
    { seed: 16, name: "Howard" },
    { seed: 8, name: "Georgia" },
    { seed: 9, name: "Saint Louis" },
    { seed: 5, name: "Texas Tech" },
    { seed: 12, name: "Akron" },
    { seed: 4, name: "Alabama" },
    { seed: 13, name: "Hofstra" },
    { seed: 6, name: "Tennessee" },
    { seed: 11, name: "SMU" },
    { seed: 3, name: "Virginia" },
    { seed: 14, name: "Wright State" },
    { seed: 7, name: "Kentucky" },
    { seed: 10, name: "Santa Clara" },
    { seed: 2, name: "Iowa State" },
    { seed: 15, name: "Tennessee State" },
  ],
  South: [
    { seed: 1, name: "Florida" },
    { seed: 16, name: "Lehigh" },
    { seed: 8, name: "Clemson" },
    { seed: 9, name: "Iowa" },
    { seed: 5, name: "Vanderbilt" },
    { seed: 12, name: "McNeese" },
    { seed: 4, name: "Nebraska" },
    { seed: 13, name: "Troy" },
    { seed: 6, name: "North Carolina" },
    { seed: 11, name: "VCU" },
    { seed: 3, name: "Illinois" },
    { seed: 14, name: "Penn" },
    { seed: 7, name: "Saint Mary's" },
    { seed: 10, name: "Texas A&M" },
    { seed: 2, name: "Houston" },
    { seed: 15, name: "Idaho" },
  ],
};

// round of 64 matchup pairs by index within each region's TEAMS array
// [0,1], [2,3], [4,5], [6,7], [8,9], [10,11], [12,13], [14,15]
export const ROUND_64_PAIRS = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [8, 9],
  [10, 11],
  [12, 13],
  [14, 15],
];

export const ROUND_NAMES = [
  "Round of 64",
  "Round of 32",
  "Sweet 16",
  "Elite 8",
  "Final Four",
  "Championship",
];

// points awarded for a correct pick in each round
export const POINTS_PER_ROUND = [1, 2, 4, 8, 16, 32];

// total possible points: 32 games r64 + 16 r32 + 8 s16 + 4 e8 + 2 ff + 1 champ = 63 games
// 32*1 + 16*2 + 8*4 + 4*8 + 2*16 + 1*32 = 32+32+32+32+32+32 = 192
export const MAX_SCORE = 192;

export const SCHEDULE = {
  "Round of 64": { start: "2026-03-19", end: "2026-03-20" },
  "Round of 32": { start: "2026-03-21", end: "2026-03-22" },
  "Sweet 16": { start: "2026-03-26", end: "2026-03-27" },
  "Elite 8": { start: "2026-03-28", end: "2026-03-29" },
  "Final Four": { start: "2026-04-04", end: "2026-04-04" },
  Championship: { start: "2026-04-06", end: "2026-04-06" },
};

// tipoff time — picks lock at this moment
export const PICKS_LOCK_TIME = new Date("2026-03-19T12:00:00-05:00");

// build a flat list of all 63 game ids in bracket order
// game ids: "{region}-r{round}-g{game}" for regional rounds
// "ff-g{1|2}" for final four, "championship" for title game
export function buildGameIds() {
  const ids = [];
  // round of 64: 4 regions * 8 games = 32
  for (const region of REGIONS) {
    for (let g = 0; g < 8; g++) {
      ids.push(`${region}-r0-g${g}`);
    }
  }
  // round of 32: 4 regions * 4 games = 16
  for (const region of REGIONS) {
    for (let g = 0; g < 4; g++) {
      ids.push(`${region}-r1-g${g}`);
    }
  }
  // sweet 16: 4 regions * 2 games = 8
  for (const region of REGIONS) {
    for (let g = 0; g < 2; g++) {
      ids.push(`${region}-r2-g${g}`);
    }
  }
  // elite 8: 4 regions * 1 game = 4
  for (const region of REGIONS) {
    ids.push(`${region}-r3-g0`);
  }
  // final four: 2 games (East/West winner vs Midwest/South winner)
  ids.push("ff-g0"); // East vs West
  ids.push("ff-g1"); // Midwest vs South
  // championship: 1 game
  ids.push("championship");
  return ids;
}
