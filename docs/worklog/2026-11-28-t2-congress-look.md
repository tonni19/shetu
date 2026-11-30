# T2: the frontend takes the Congress look

- Author: Sadia Noman Tonni
- Branch: feature/congress-look
- Date: 2026-11-28

## What I did
Restyled every screen after the Congress build (shetu-congress, by Maruf, Tonni and Rowshonur Rahman Rizvy), keeping our stack: React, Vite, TypeScript, plain CSS, React Router 8. The sign-in has a crimson panel and demo-account cards. The app has a sidebar and a top bar. The case list is a table with stage dots. The case page has a header, the bridge (Map, Hold, Fit as tabs) and the Role Map. Evidence badges: Said green, Documented gold, Suggested crimson; confirmation is a second badge.

## Why
The team wants one look across the Congress build and this app. Decision 34.

## How it works
New files: `Icon.tsx` (Lucide shapes, copied), `ArchLogo.tsx`, `ui.tsx` (Panel, Badge, Avatar), `Bridge.tsx`, `StageDots.tsx`, `stages.ts`. `BridgeMark.tsx` and `StageSteps.tsx` are removed. The server still decides the stage; `stages.ts` only maps it. No data shape or route changed, so `docs/API-CONTRACT.md` is untouched.

## How I tested it
`npm run typecheck` and `npm run build` pass. In a real browser against the real backend: sign-in, the list and the case as manager, employee and HR; 403 and 404 screens; phone width (390 px) with no sideways scrolling. The only console errors were the expected 401 from the signed-out check. All `data-testid` hooks used by Nazha's Selenium tests (PR #35) are kept; I have not run that suite.

## Not finished / known problems
- No stubs. Hold and Fit tabs say "not part of the app yet".
- There is no "blocked" state on the bridge: the API sends no rule results yet.
- Fonts load from Google Fonts (needs Maruf's confirmation); icons are copied from Lucide (ISC licence).
- The sign-in slogan "Map the job. Hold the role. Fit the return." is our own wording.
