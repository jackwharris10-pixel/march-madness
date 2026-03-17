// client for The Odds API — fetches NCAA tournament scores and maps to bracket

const ODDS_API_BASE = "https://api.the-odds-api.com/v4";
const SPORT_KEY = "basketball_ncaab";

// fetch completed game scores from the odds api
// returns raw api response array of completed games
export async function getNCAAScores() {
  const apiKey = process.env.ODDS_API_KEY;
  if (!apiKey) {
    console.warn("ODDS_API_KEY not set — skipping live scores");
    return [];
  }

  const url = new URL(`${ODDS_API_BASE}/sports/${SPORT_KEY}/scores/`);
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("daysFrom", "3"); // fetch scores from last 3 days
  url.searchParams.set("dateFormat", "iso");

  try {
    const res = await fetch(url.toString(), {
      next: { revalidate: 60 }, // cache for 60 seconds
    });

    if (!res.ok) {
      console.error(`Odds API error: ${res.status} ${res.statusText}`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to fetch scores from Odds API:", err?.message);
    return [];
  }
}

// parse a single odds api game into a simplified format
// returns { homeTeam, awayTeam, homeScore, awayScore, winner, completed, commenceTime }
function parseGame(game) {
  const scores = game?.scores ?? [];
  const completed = game?.completed ?? false;

  let homeScore = null;
  let awayScore = null;

  for (const s of scores) {
    if (s?.name === game?.home_team) homeScore = parseInt(s?.score ?? 0, 10);
    if (s?.name === game?.away_team) awayScore = parseInt(s?.score ?? 0, 10);
  }

  let winner = null;
  if (completed && homeScore !== null && awayScore !== null) {
    winner = homeScore > awayScore ? game?.home_team : game?.away_team;
  }

  return {
    homeTeam: game?.home_team,
    awayTeam: game?.away_team,
    homeScore,
    awayScore,
    winner,
    completed,
    commenceTime: game?.commence_time,
    id: game?.id,
  };
}

// normalize a team name from the odds api to match our bracket data
// the api may use different name formats — do best-effort fuzzy matching
function normalizeTeamName(apiName, bracketTeams) {
  if (!apiName) return null;

  // direct match first
  const direct = bracketTeams.find(
    (t) => t.name.toLowerCase() === apiName.toLowerCase()
  );
  if (direct) return direct.name;

  // partial match — api name contains our team name or vice versa
  const partial = bracketTeams.find(
    (t) =>
      apiName.toLowerCase().includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(apiName.toLowerCase())
  );
  if (partial) return partial.name;

  return null;
}

// fetch scores and map winners to our bracket game ids
// returns { [gameId]: winnerName } for completed games we can identify
export async function getBracketResults(bracketTeams) {
  const games = await getNCAAScores();
  const results = {};

  for (const raw of games) {
    const game = parseGame(raw);
    if (!game.completed || !game.winner) continue;

    // try to match the winner to one of our bracket teams
    const matchedWinner = normalizeTeamName(game.winner, bracketTeams ?? []);
    if (!matchedWinner) continue;

    // we can't reliably determine the game id without knowing both participants
    // the caller should pass the current bracket state to do full reconciliation
    // for now, store by a composite key and let the route handler resolve
    const key = `odds-${game.id}`;
    results[key] = {
      winner: matchedWinner,
      homeTeam: game.homeTeam,
      awayTeam: game.awayTeam,
      homeScore: game.homeScore,
      awayScore: game.awayScore,
      commenceTime: game.commenceTime,
    };
  }

  return results;
}

// fetch raw completed scores for display — no bracket mapping needed
export async function getCompletedScores() {
  const games = await getNCAAScores();
  return games
    .map(parseGame)
    .filter((g) => g.completed)
    .sort((a, b) => new Date(b.commenceTime) - new Date(a.commenceTime));
}
