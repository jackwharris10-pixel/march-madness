// file-based storage for picks and results
// reads and writes json files in the data/ directory

import fs from "fs";
import path from "path";

// resolve data directory relative to project root
const DATA_DIR = path.join(process.cwd(), "data");
const PICKS_FILE = path.join(DATA_DIR, "picks.json");
const RESULTS_FILE = path.join(DATA_DIR, "results.json");

// ensure the data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// read and parse a json file, returning a default value if missing or corrupt
function readJson(filePath, defaultValue = {}) {
  try {
    if (!fs.existsSync(filePath)) return defaultValue;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

// write an object to a json file with pretty printing
function writeJson(filePath, data) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// get picks for a specific participant by name
export function getPicks(name) {
  const all = readJson(PICKS_FILE);
  if (!name) return all;
  return all[name] ?? null;
}

// save picks for a participant, with a timestamp
export function savePicks(name, picks, tiebreaker) {
  const all = readJson(PICKS_FILE);
  all[name] = {
    picks,
    tiebreaker: tiebreaker ?? null,
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  writeJson(PICKS_FILE, all);
  return all[name];
}

// get all submitted picks across all participants
export function getAllPicks() {
  return readJson(PICKS_FILE);
}

// get actual game results
export function getResults() {
  return readJson(RESULTS_FILE);
}

// save game results (admin only — no auth check here, handled by route)
export function saveResults(results) {
  writeJson(RESULTS_FILE, results);
  return results;
}

// check if a participant has submitted picks
export function hasSubmitted(name) {
  const all = readJson(PICKS_FILE);
  return name in all;
}

// get submission metadata for a participant (timestamp, tiebreaker) without picks
export function getSubmissionMeta(name) {
  const all = readJson(PICKS_FILE);
  const entry = all[name];
  if (!entry) return null;
  return {
    name,
    submittedAt: entry.submittedAt,
    updatedAt: entry.updatedAt,
    tiebreaker: entry.tiebreaker,
    hasPicks: !!entry.picks,
  };
}
