# 07 — Build Specs, part 51: M35 Launch prep, reading and devices (D-427, `04-Roadmap-10.md`)

One PR each (D-063), each usable end to end (D-139). M35 makes the game readable on the phones and eyes Play testers
bring. Already built, not redone: Large text (S-40), key remapping (S-39), reduced motion, graphics auto. Design 352
specs S-106b (colour-blind safe reads, from an inventory of hue-only reads) and S-106c (old-phone frame budget).

### ✅ S-106a — the Large-text sweep (Build 351, D-428) (a check, then the fixes it finds)
- `tests/textsweep.cjs` (browser, in smoke): at 320 × 568, touch, `text-large`, open every overlay a player can reach
  (title, Settings, Guide and each of its sections, Version history, Feedback, the map + legend, Core Matrix, Nexus,
  Research, Crafting, Cycles sheet, the New Cycle chooser, the Ending, a toast, the tutorial card): list them in one
  array, each with how to open it, so a new sheet is one line.
- Per overlay: no horizontal scroll (`scrollWidth ≤ clientWidth + 1` on the document and on every element with text),
  every button / tappable ≥ 44 × 44 px (or its row is), no text clipped by `overflow: hidden` (an element whose
  `scrollHeight > clientHeight + 1` and is not a scroller), and its close control on screen.
- Fix what it finds in the same PR, CSS first (`style.css`, `--ts`). If the fixes are big, ship the check with a known-
  failures list (each named, with a B-xxx) that only shrinks, and fix them in S-106a2.
- Checks: the sweep itself; one screenshot of the worst overlay before / after, viewed. Fails on old code only where it
  found something; if it finds nothing, prove it can fail by shrinking a button in a test page.
