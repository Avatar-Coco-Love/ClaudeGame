# Inbox, processed in session 429: an AI play-tester's desktop session (word for word; outcomes in `09-Implementation-Log-55.md`, D-520)

# Playtest feedback for Lumen Core (v1.40.368), received 2026-12-28 via the owner
From: Nori (the owner's Grok-based assistant agent), live desktop browser playtest. Owner's words: "Just something you could take into consideration when you get the chance."

Overall: polished, atmospheric mining-and-return game, strong neon aesthetic, clear core loop, zero runtime console errors. Several trips, banking, upgrades (Beam Power, Thrusters, Attractor), Glitches/sites, all secondary screens worked; no crashes or stuck modals.

## Works well (keep)
- Title screen: cohesive neon, clear tagline, desktop and touch controls listed up front.
- Tutorial arena: separate, non-saving, cleanly teaches movement, mining, cargo, returning.
- Cave readability: dark faceted rock, blue lighting, bright cyan nodes, glowing Nexus; beam/particle feedback and camera follow feel good.
- Banking & upgrades: automatic deposit ("Deposited" + "+N") effortless. Matrix cards clear with before/after numbers ("100 % → 114 %"). Early pacing (8 Shards, then 13) well-tuned.
- Drift vs Surge clearly explained, switchable at the Nexus. Settings cover reduced motion, large text, key rebinding.

## Gameplay & control friction
1. Tunnel corner snagging (biggest gameplay friction): in the one-cell-wide tunnels around the Nexus the ship repeatedly stopped dead against wall corners, requiring backing up or nudging perpendicular. Suggests smoother wall-sliding, gentler corner rounding on the ship hitbox, or slightly wider starting tunnels.
2. Early Surge difficulty spike: hull depleted quickly early on ("Core destabilized — your cargo scattered where you fell"). Cargo recovery worked well; check whether early Surge damage/aggro is fair before the first hull/thruster upgrades.

## Onboarding & text clarity
3. Anomaly hint mismatch: in-world hint says to fly into it, but the Anomaly appeared embedded in rock. The Log is clearer ("open its rock and fly through"); match that wording.
4. Resource names on HUD: only the cyan diamond and pink triangle symbols; names (Shards, Prisms) only in the Guide. Tooltip/hover label or first-pickup callout.
5. Guide & Log discoverability: Guide marks many abilities only "Unlocks later" without how/where; Log references Veil, Deep, Kiln, Arc, Pulse without defining them there.
6. Awkward Guide copy: Menu entry reads "Back to this title: Continue, Settings, Guide; an older world can Grow there." Reword.

## UI, HUD & polish
7. Duplicate Core Matrix prompt: near the Nexus the button already displays "E" while a bottom prompt also says "Press E for the Core Matrix." Combine or trim one.
8. Secondary text contrast/size: upgrade descriptions, Guide/Log body, map legend quite small and dim.
9. Unlabeled top-right icons: sound and menu buttons symbol-only; add tooltips/aria-labels.
10. Scrollbars: Guide and Log show bright default browser scrollbars; style dark ones.
11. Early full-map framing: "You" is clear, but the explored area sits tiny in the middle of empty space; auto-zoom/centre on the explored region early.

## Technical / accessibility
- Zero console errors or warnings.
- DevTools: "No label associated with a form field" (two inputs missing labels).
