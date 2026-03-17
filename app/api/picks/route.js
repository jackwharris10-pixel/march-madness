// api route: GET /api/picks, POST /api/picks

import { NextResponse } from "next/server";
import { getPicks, savePicks, getAllPicks } from "../../../lib/storage.js";
import { PICKS_LOCK_TIME } from "../../../lib/bracket-data.js";
import { getParticipant } from "../../../lib/participants.js";

// check if picks are locked (after first tipoff)
function picksAreLocked() {
  return new Date() >= PICKS_LOCK_TIME;
}

// GET /api/picks?name=Jack → return picks for one person
// GET /api/picks → return all picks
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");

  if (name) {
    const picks = getPicks(name);
    if (!picks) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ data: picks });
  }

  const all = getAllPicks();
  return NextResponse.json({ data: all });
}

// POST /api/picks — save picks for a participant
// body: { name, picks, tiebreaker }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, picks, tiebreaker } = body ?? {};

  // validate name
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  // check participant exists in our pool
  const participant = getParticipant(name);
  if (!participant) {
    return NextResponse.json(
      { error: `Unknown participant: ${name}` },
      { status: 400 }
    );
  }

  // validate picks structure
  if (!picks || typeof picks !== "object") {
    return NextResponse.json({ error: "picks is required" }, { status: 400 });
  }

  // block submissions after lock time
  if (picksAreLocked()) {
    return NextResponse.json(
      {
        error: "Picks are locked — tournament has started",
        lockedAt: PICKS_LOCK_TIME.toISOString(),
      },
      { status: 403 }
    );
  }

  const saved = savePicks(name, picks, tiebreaker);
  return NextResponse.json({ data: saved, success: true });
}
