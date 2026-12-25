# Lead

**State:** version 1.0 is finished as a candidate and waits for its first play by a person. It is not released: it has no `release/` folder and no entry in `games.json`. `PLAYTEST.md` has the form for the first play. SPEC.md section 15 says how the game ended up against its plan.

## Open

- A person plays it, listens to it and looks at it; then the checklist in `PROVENANCE.md` is signed.
- Whether a corner of the Bellows Kite's room is safe for a player who only waits.
- Whirr and the Magpie fly through banks. That is meant: they come from the sky, and stopping them would let a player hide.
- The WIPO Global Brand Database has not been searched for the name.

## Settled while building (all in `src/engine.h`)

1. **Rows** in code are 0 to 7 for r1 to r8, as in the ring formula of 7.6. Text files keep r1 to r8. Band rows are 0 to 4 for r2 to r6.
2. **`screen_id`** starts at 1, so 0 means "not running yet". `GATE_BOSS` is 3.
3. **`things_step()`** wakes enemies itself and calls `thing_start()` in `special.c` for everything else.
4. **A crate** is a block with `BP_BREAK`; `shots.s` reports each hit through `seed_landed(.., LAND_BREAK)`.
5. **Flying plus safe to touch** means "can be stood on"; the flag byte has no bit left for it.
6. **Tables are stored by column:** `foe_tab[FT_HP + kind]`, no multiplication. A boss line uses 18 of its 24 bytes.
7. **An arena's header** repeats its stage's header, so the results still know the par.
8. **Shared variables** sit in main memory. Zero page is private to each module.
9. **`#` is a map character,** so comments in data files stand only above the first `[part]`.
10. **`src/engine.inc`** (constants for assembly) is generated from `engine.h` and `sound.h`: keep those to `#define NAME number`.
11. **`bg-g-*`** are the sheets of the trial maps in `data/`. `make-bg.mjs` never writes them.
