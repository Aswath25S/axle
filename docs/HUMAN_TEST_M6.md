# M6 human test: two people, two minutes (SPEC §11, M6 acceptance)

**Goal.** Two people who don't know the project can, starting from the Home page and within 2 minutes, explain:

1. **What changed** — the size above which state-backed solar and wind sites must stop on command fell from 10 MW to 1 MW (over 5 MW from 1 Dec 2026; 1–5 MW from 1 Mar 2027).
2. **How many 1–5 MW sites exist** — about 1,800 solar sites (1,789; 4,836 MW), plus 258 onshore-wind sites, *in scope by size*.
3. **What blocks Axle from reaching them** — the 1–5 MW sites are reached through the firms that build and maintain them and through commercial inverter brands, with no public data on who those are (the "open gap"); for homes, Axle's French partners cover only about 6% of home inverters, while three microinverter brands that aren't partners cover about two-thirds.

## Setup (5 minutes)

1. `cd site && npm run build && npm run preview` (or use the deployed URL once M7 is done).
2. Open `http://localhost:4321/` on a laptop **and** on a phone (375 px wide is fine) — run one person on each if you can.
3. Don't explain anything about the project beforehand. Say only: "This is a site about a French energy rule. You have two minutes, starting on this page."

## Script

- Start a 2-minute timer when the page is on screen.
- Let them click anywhere. Don't answer questions; note them.
- At 2:00, close the laptop and ask the three questions below, in order. Write down their words.

| # | Question | Pass if they say… |
|---|---|---|
| 1 | What changed? | threshold down to 1 MW (any mention of 1 MW and stopping/curtailment on command) |
| 2 | Roughly how many 1–5 MW sites are there? | ~1,800 solar (1,500–2,100 accepted), or ~2,000 incl. wind |
| 3 | What stops Axle from reaching them? | no public data on who builds/maintains/controls them, **or** current partners cover few home inverters / the big micro brands aren't partners |

## Results

| Tester | Device | Q1 | Q2 | Q3 | Time to first answer | Notes / confusions |
|---|---|---|---|---|---|---|
| 1 | | ☐ | ☐ | ☐ | | |
| 2 | | ☐ | ☐ | ☐ | | |

**Acceptance:** both testers pass all three questions. If not, note which page or wording confused them and log it in `docs/PROGRESS.md` under "Open issues".
