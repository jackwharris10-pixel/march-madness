"use client";

import { PARTICIPANTS } from "@/lib/participants";

// profile type meta: emoji, one-liner
const PROFILE_META = {
  "Chalk Walker": {
    emoji: "📐",
    tagline: "Picks favorites in pen. Never met a 1-seed they didn't trust.",
    color: "#1D4ED8",
    bg: "#EFF6FF",
    border: "#BFDBFE",
  },
  "Chaos Agent": {
    emoji: "🌪️",
    tagline: "Watching Gonzaga lose is a March tradition.",
    color: "#BE123C",
    bg: "#FFF1F2",
    border: "#FECDD3",
  },
  "Cinderella Believer": {
    emoji: "👟",
    tagline: "The glass slipper fits. Every year. Even when it doesn't.",
    color: "#15803D",
    bg: "#F0FDF4",
    border: "#BBF7D0",
  },
  "Conference Loyalist": {
    emoji: "🏈",
    tagline: "Trusts their conference over math. Respect.",
    color: "#6D28D9",
    bg: "#F5F3FF",
    border: "#DDD6FE",
  },
  Homer: {
    emoji: "🐯",
    tagline: "Orange-tinted glasses, permanently affixed.",
    color: "#C2410C",
    bg: "#FFF7ED",
    border: "#FED7AA",
  },
  "Stat Goblin": {
    emoji: "📊",
    tagline: "KenPom subscriber. Loses to gut-pickers anyway.",
    color: "#065F46",
    bg: "#ECFDF5",
    border: "#A7F3D0",
  },
};

function getMeta(type) {
  return (
    PROFILE_META[type] ?? {
      emoji: "🎲",
      tagline: "Pure vibes. Occasionally correct.",
      color: "#374151",
      bg: "#F9FAFB",
      border: "#E5E7EB",
    }
  );
}

// ─── win probability bar ──────────────────────────────────────────────────────
function WinProbBar({ pct }) {
  const clamped = Math.min(Math.max(pct ?? 0, 0), 100);
  const color =
    clamped >= 55 ? "#16A34A" : clamped >= 30 ? "#F56600" : "#DC2626";
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1.5">
        <span>Win Probability</span>
        <span style={{ color }}>{clamped}%</span>
      </div>
      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

// ─── stat row ─────────────────────────────────────────────────────────────────
function StatRow({ label, value, highlight = false }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <span
        className={`text-sm font-bold ${highlight ? "" : "text-gray-800"}`}
        style={highlight ? { color: "#F56600" } : {}}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

// ─── clemson loyalty block ────────────────────────────────────────────────────
function ClemsonStatus({ loyalty }) {
  if (!loyalty) return null;
  const { loyal, howFar, shameMessage } = loyalty;

  return (
    <div
      className="rounded-xl px-4 py-3 border text-sm"
      style={{
        backgroundColor: loyal ? "#FFF7ED" : "#FFF1F2",
        borderColor: loyal ? "#FED7AA" : "#FECDD3",
      }}
    >
      <p className="font-semibold leading-snug" style={{ color: loyal ? "#C2410C" : "#BE123C" }}>
        {shameMessage}
      </p>
      {loyal && howFar && (
        <p className="text-xs mt-1 font-medium" style={{ color: "#92400E" }}>
          Took Clemson to: {howFar}
        </p>
      )}
    </div>
  );
}

// ─── ProfileCard ──────────────────────────────────────────────────────────────
export default function ProfileCard({ participant, standings = null }) {
  const p =
    typeof participant === "string"
      ? PARTICIPANTS.find((x) => x.name === participant)
      : participant;

  if (!p) return null;

  // merge standings data if provided
  const s = standings?.find?.((x) => x.name === p.name) ?? null;
  const profile = s?.profile ?? null;
  const loyalty = s?.clemsonLoyalty ?? null;
  const cbbScore = s?.score ?? null;
  const maxPossible = s?.maxPossible ?? null;

  const meta = getMeta(profile?.type);
  const hasSubmitted = cbbScore !== null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* header strip */}
      <div
        className="h-1.5"
        style={{ backgroundColor: p.color }}
      />

      <div className="p-5">
        {/* top row: avatar + name + badges */}
        <div className="flex items-start gap-3 mb-4">
          {/* avatar */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-md shrink-0"
            style={{ backgroundColor: p.color }}
          >
            {p.initials}
          </div>

          {/* name + badges */}
          <div className="flex-1 min-w-0 pt-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-xl font-black text-gray-900 leading-tight">
                {p.name}
              </h3>
              {p.crown && <span className="text-base leading-none">👑</span>}
            </div>

            {/* profile type pill */}
            {profile?.type ? (
              <span
                className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-1 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: meta.bg,
                  color: meta.color,
                  borderColor: meta.border,
                }}
              >
                <span>{meta.emoji}</span>
                <span>{profile.type}</span>
              </span>
            ) : (
              <span className="inline-flex items-center mt-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-400 border border-gray-200">
                Not submitted
              </span>
            )}
          </div>

          {/* cbb score badge */}
          {hasSubmitted && (
            <div className="shrink-0 text-right">
              <div
                className="text-2xl font-black leading-none"
                style={{ color: "#F56600" }}
              >
                {cbbScore}
              </div>
              <div className="text-[11px] text-gray-400 font-medium">CBB pts</div>
              {maxPossible != null && (
                <div className="text-[11px] text-gray-300">max {maxPossible}</div>
              )}
            </div>
          )}
        </div>

        {/* personality tagline */}
        {profile?.type && (
          <p className="text-sm text-gray-500 italic mb-4 leading-relaxed">
            &ldquo;{meta.tagline}&rdquo;
          </p>
        )}

        {/* win probability (only if bracket submitted) */}
        {hasSubmitted && profile && (
          <div className="mb-4">
            <WinProbBar pct={profile.chalkScore ?? 50} />
          </div>
        )}

        {/* stats grid */}
        <div className="mb-4">
          {hasSubmitted && profile ? (
            <>
              <StatRow label="Upsets Picked" value={profile.upsetCount} />
              <StatRow label="Chalk Score" value={`${profile.chalkScore}/100`} />
              <StatRow label="Champion Pick" value={s?.picks?.championship ?? "—"} highlight />
              <StatRow label="Bracket Twin" value={profile.bracketTwin ?? "—"} />
              <StatRow label="Clemson Run" value={profile.clemsonRun ?? "—"} />
            </>
          ) : (
            <div className="py-3 text-center text-sm text-gray-400">
              No bracket submitted yet
            </div>
          )}
        </div>

        {/* divider */}
        <div className="border-t border-gray-100 my-3" />

        {/* cfb history */}
        <div>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
            CFB History
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "All-Time Rank", value: `#${p.cfbRank}` },
              { label: "All-Time Pts", value: p.cfbAllTime.toLocaleString() },
              { label: "2025 Rank", value: `#${p.cfb2025Rank}` },
            ].map((s) => (
              <div key={s.label} className="bg-gray-50 rounded-xl p-2.5 text-center">
                <div className="text-sm font-black text-gray-800">{s.value}</div>
                <div className="text-[10px] text-gray-400 font-medium mt-0.5 leading-tight">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* clemson loyalty (only if submitted) */}
        {loyalty && (
          <div className="mt-4">
            <ClemsonStatus loyalty={loyalty} />
          </div>
        )}
      </div>
    </div>
  );
}
