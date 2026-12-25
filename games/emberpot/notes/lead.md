# Lead

**State:** version 1.0 is released (2026-12-25). Version 1.1, live solids on PocketCart, is finished and not released (2026-12-26): it needs a PocketCart with the solid chip, and its gates pass only there. Both still wait for their first play by a person. `PLAYTEST.md` has the decisions of every step and the form for the first play.

## Open

- A person plays it, listens to it and looks at it; then the checklist in `PROVENANCE.md` is signed.
- Whether 2-4, 3-3 and 3-6 are too hard. The numbers are in `stages.md`.
- The WIPO Global Brand Database has not been searched for the name.
- The home bank is 1,242 bytes over the tenth that should stay free. `play.md` says where room could come from.
- 12 KB of tiles are free, and the next two dishes need 56. Section 10.1 of `SPEC.md` has the choices.

## Settled while building

1. **Title tiles.** Section 12.2 stands: slot 1 is `bg-hud` on every card. The title's rim moves in slot 0, so `bg-title` has its two frames there.
2. **Constants for assembly.** `src/make-defs.mjs` writes `src/defs.inc` from the `#define NAME number` lines of the headers. No size is typed twice.
3. **`PROFILE`** is a constant in `src/profile.h`, 0 in the game. Set it to 1 only to measure.
4. **`stage_load`**, `stage_rec` and `stage_mark` are in `src/load.s`. `levels.s` holds data only, written by the packer.
5. **The crowd.** 5 big enemies and 3 ants at most (section 7.7).
6. **`way_best(mover)`** is part of `core.h`: the engine picks an enemy's way in, `foes.c` only calls it.
7. **A 16-letter message part** leaves room for 3 cell changes in that frame, not 4. Section 12.2 step 10 reads "at most 4".
8. **Resting enemies on a stream** stay where they are. Before, they were carried off and jumped back.
