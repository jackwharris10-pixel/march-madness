# The Pick'em — Implementation Plan

## Architecture

```
march-madness/
├── app/
│   ├── layout.js          # Root layout, fonts, metadata
│   ├── page.js            # Landing — pick your name, see leaderboard
│   ├── globals.css         # Tailwind + custom styles (LIGHT MODE)
│   ├── bracket/
│   │   └── page.js        # Interactive bracket fill-out page
│   ├── leaderboard/
│   │   └── page.js        # Full standings, profiles, analysis
│   └── api/
│       ├── picks/
│       │   └── route.js   # GET/POST picks per user
│       ├── scores/
│       │   └── route.js   # GET live scores from Odds API
│       ├── leaderboard/
│       │   └── route.js   # GET standings + analysis
│       └── imessage/
│           └── route.js   # POST trigger iMessage update
├── components/
│   ├── Bracket.js         # Visual bracket — click to advance
│   ├── BracketRegion.js   # Single region (16 teams)
│   ├── Matchup.js         # Single matchup (two teams, click winner)
│   ├── Leaderboard.js     # Standings table
│   ├── ProfileCard.js     # Person card with avatar, stats, analysis
│   ├── TeamLogo.js        # Team display with seed badge
│   └── Header.js          # Nav + person selector dropdown
├── lib/
│   ├── bracket-data.js    # All 64 teams, seeds, regions, matchups
│   ├── participants.js    # 17 people, CFB stats, avatars (initials for now)
│   ├── scoring.js         # Scoring logic (1-2-4-8-16-32)
│   ├── analysis.js        # Win probability, personality profiles, loyalty checks
│   ├── odds-api.js        # The Odds API client
│   ├── sheets.js          # Google Sheets API client (CFB standings)
│   └── storage.js         # JSON file storage for picks (simple, no DB)
├── scripts/
│   └── imessage.sh        # AppleScript to send iMessage to "cfb pickem"
├── data/
│   └── picks.json         # Stored picks (gitignored in prod, seeded locally)
├── public/
│   └── (team logos if we grab them)
├── package.json
├── next.config.js
├── tailwind.config.js
└── vercel.json
```

## Storage Strategy
- **No database** — picks stored in a JSON file (`data/picks.json`)
- On Vercel: use Vercel KV (Redis) or Vercel Blob for persistence
- Locally: JSON file is fine
- Simple key-value: `{ "Jack": { picks: {...}, tiebreaker: 142, timestamp: "..." } }`

## Agent Workstreams (parallel)

### Agent 1: Project Scaffolding
- Initialize Next.js with Tailwind
- package.json with dependencies (googleapis, node-fetch)
- next.config.js, vercel.json
- tailwind.config.js with custom colors (Clemson orange #F56600, purple #522D80)
- globals.css — light mode, clean typography
- app/layout.js with fonts and metadata

### Agent 2: Data Layer + API Routes
- lib/bracket-data.js — all 64 teams, seeds, regions, matchup structure
- lib/participants.js — 17 people with CFB stats
- lib/scoring.js — scoring engine
- lib/storage.js — read/write picks
- lib/odds-api.js — Odds API client
- app/api/picks/route.js
- app/api/scores/route.js
- app/api/leaderboard/route.js

### Agent 3: Bracket UI
- components/Bracket.js — full visual bracket with SVG connector lines
- components/BracketRegion.js — 16-team region
- components/Matchup.js — clickable matchup
- components/TeamLogo.js — team with seed badge
- app/bracket/page.js — bracket page with user selector + submit

### Agent 4: Landing Page + Leaderboard + Profiles
- app/page.js — hero, name picker, quick standings
- components/Header.js — nav bar
- components/Leaderboard.js — full standings table
- components/ProfileCard.js — avatar, analysis, personality
- lib/analysis.js — win probability, personality profiles, Clemson loyalty
- app/leaderboard/page.js

### Agent 5: Integrations
- lib/sheets.js — Google Sheets read for CFB data
- scripts/imessage.sh — AppleScript for iMessage
- app/api/imessage/route.js — trigger endpoint
- The Odds API key setup

## Design Direction
- **LIGHT MODE** (Jack's cofounder hates dark mode)
- Clemson orange (#F56600) and purple (#522D80) as accent colors
- Clean, ESPN-bracket-inspired layout
- Mobile responsive
- Animations on bracket advancement
- Fun micro-interactions (confetti on submit, flame emoji on Clemson disloyalty)

## Scoring
- Round of 64: 1 point per correct pick
- Round of 32: 2 points
- Sweet 16: 4 points
- Elite 8: 8 points
- Final Four: 16 points
- Championship: 32 points
- Max possible: 192 points
- Tiebreaker: total points in championship game

## Clemson Loyalty System
- Clemson is 8-seed in South Region (vs 9. Iowa)
- If someone picks Iowa over Clemson → flag them
- If Clemson wins and they picked against → public shaming on leaderboard + iMessage blast
- Loyalty badge for anyone who rides Clemson deep

## Personality Profiles (based on picks)
- "Chalk Walker" — mostly picks higher seeds
- "Chaos Agent" — lots of upset picks
- "Homer" — picks Clemson/SEC teams disproportionately
- "Cinderella Believer" — picks multiple 12+ seeds to advance
- "Conference Loyalist" — favors one conference
- "Bracket Twin" — highest overlap with another participant
- Win probability based on historical seed advancement rates
