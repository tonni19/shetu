# 2026-11-28: Sign-in page top cut off on short windows

## What was done
Fixed a layout bug in `frontend/src/styles.css` (Tonni's file, T2): on screens 1024 px wide or more, the sign-in form column was centred with `align-items: center`. When the window is shorter than the form, centring pushes the top above the scroll start, so the heading "Sign in to the demo workspace" was cut off and could not be scrolled to. The box now centres itself with `margin-block: auto` and the column aligns to the top, so it centres when there is room and starts at the top when there is not.

## How I tested it
Measured the heading's top edge in a real browser: at 1535x690 it was -23 px before (hidden) and 32 px after (visible, and the column scrolls). At 1280x860 and 1920x1080 nothing changed. `npm run typecheck` and `npm run build` pass.

## Not finished / known problems
None known. Tonni owns this file; please check it matches how you want the sign-in page to look.
