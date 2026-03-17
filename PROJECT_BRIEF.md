# The Pick'em — March Madness 2026

## What
March Madness bracket app for the CFB Pick'em group (Clemson business frat + friends). Showcase of what Claude Code can build overnight vs Ben's Google Sheets empire.

## Participants (17)
Ben, Jack, Jackson, Trace, Will, Drew, Alex, Hudson, Grayson, Sam, Miles, Max, Joel, Rhame, Emerson, Gavin, Jacob

## Core Features
- Visual click-to-advance bracket — all 63 games, ~5 min to fill out
- Standard scoring: 1-2-4-8-16-32 points per round
- Tiebreaker: predict championship game total score
- Name from dropdown (no auth), picks are public
- Pick deadline: Thursday March 19 (first tipoff)
- Ben can admin if he wants (enter results, lock picks)

## Data & Integrations
- The Odds API — auto-update game results as games finish
- Google Sheets API — pull CFB all-time standings (read/write)
- iMessage — send updates to "cfb pickem" group chat from Jack's Mac

## Fun Features
- Clemson loyalty flaming: pick against Clemson + Clemson wins = public shaming
- Win probability ranking for each person's bracket
- Personality profiles: "upset hunter", "chalk picker", "SEC loyalist", etc.
- Football auto-fill mode: analyze CFB pick history → suggest CBB bracket
- Bracket busted alerts
- Upset alerts
- "Who needs X to win" scenarios
- Stats: most chalk picks, biggest upset hunter, bracket twins

## 2026 NCAA Tournament Bracket

### East Region
1. Duke vs. 16. Siena
8. Ohio State vs. 9. TCU
5. St. John's vs. 12. Northern Iowa
4. Kansas vs. 13. Cal Baptist
6. Louisville vs. 11. South Florida
3. Michigan State vs. 14. North Dakota State
7. UCLA vs. 10. UCF
2. UConn vs. 15. Furman

### West Region
1. Arizona vs. 16. LIU
8. Villanova vs. 9. Utah State
5. Wisconsin vs. 12. High Point
4. Arkansas vs. 13. Hawaii
6. BYU vs. 11. Texas/NC State (play-in)
3. Gonzaga vs. 14. Kennesaw State
7. Miami (FL) vs. 10. Missouri
2. Purdue vs. 15. Queens

### Midwest Region
1. Michigan vs. 16. UMBC/Howard (play-in)
8. Georgia vs. 9. Saint Louis
5. Texas Tech vs. 12. Akron
4. Alabama vs. 13. Hofstra
6. Tennessee vs. 11. SMU/Miami (OH) (play-in)
3. Virginia vs. 14. Wright State
7. Kentucky vs. 10. Santa Clara
2. Iowa State vs. 15. Tennessee State

### South Region
1. Florida vs. 16. Prairie View A&M/Lehigh (play-in)
8. Clemson vs. 9. Iowa
5. Vanderbilt vs. 12. McNeese
4. Nebraska vs. 13. Troy
6. North Carolina vs. 11. VCU
3. Illinois vs. 14. Penn
7. Saint Mary's vs. 10. Texas A&M
2. Houston vs. 15. Idaho

## #1 Seeds
- Duke (East) — overall #1
- Arizona (West)
- Michigan (Midwest)
- Florida (South)

## CFB All-Time Standings (from Google Sheet)
1. Jack — 1865 pts
2. Will — 1861 pts
3. Grayson — 1852 pts
4. Hudson — 1828 pts
5. Trace — 1822 pts
6. Jackson — 1810 pts
7. Sam — 1806 pts
8. Drew — 1805 pts
9. Alex — 1792 pts
10. Ben — 1781 pts
11. Miles — 1770 pts
12. Joel — 1232 pts
13. Max — 1094 pts
14. Gavin — 411 pts
15. Emerson — 394 pts
16. Rhame — 339 pts
17. Jacob — 325 pts

## 2025 CFB Season Rankings
1. Jack — 444 pts
2. Joel — 436.5 pts
3. Grayson — 436 pts
4. Hudson — 434.5 pts
5. Trace — 433.5 pts
6. Jackson — 424 pts
7. Will — 423 pts
8. Sam — 420.5 pts
9. Max — 411.5 pts
10. Gavin — 411 pts
11. Ben — 406.5 pts
12. Alex — 402.5 pts
13. Emerson — 393.5 pts
14. Miles — 392 pts
15. Drew — 391 pts
16. Rhame — 339 pts
17. Jacob — 325 pts

## Tech Stack
- Frontend: Next.js (Vercel)
- Hosting: Vercel
- API: The Odds API (free tier, 500 req/month)
- Google Sheets API for CFB data
- AppleScript for iMessage (local Mac script)
- Project name: "The Pick'em"

## Schedule
- First Four: Tue March 17 & Wed March 18
- Round of 64: Thu March 19 & Fri March 20
- Round of 32: Sat March 21 & Sun March 22
- Sweet 16: Thu March 26 & Fri March 27
- Elite 8: Sat March 28 & Sun March 29
- Final Four: Sat April 4 (Lucas Oil Stadium, Indianapolis)
- Championship: Mon April 6

## Group Context
- Clemson business frat + friends
- Group iMessage chat: "cfb pickem"
- Ben is the Google Sheets wizard who runs everything currently
- This is a "look what Claude Code built overnight" flex
