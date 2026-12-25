# Knuckle Lantern (灯笼擂台): spec

Status: approved in advance by Lin (2026-12-23, through Muse) as a direction; this spec is the agent's design. The quality bar is "the first game a visitor sees on game.lywedo.com".

## 1. Goal, win and lose

- One screen, no scrolling. Bao (the player) fights on a rooftop deck. Enemies come in **three rounds**; at most **two enemies are on screen at once**, and a reinforcement walks in from a screen edge when one is knocked out.
  - Round 1: 2 Skewer thugs (slow, easy).
  - Round 2: Tofu + Skewer, then a second Tofu walks in after the first KO (3 enemies).
  - Round 3: Wok (boss) + Skewer, then a Tofu walks in after the first KO (3 enemies). The round ends when all are out.
- **Win:** clear round 3. "YOU WIN!" with Bao's win pose, then a results card (time, best combo, damage taken). Start plays again from round 1; B goes to the title.
- **Lose:** Bao's HP reaches 0: slow-motion KO, then "TRY AGAIN? START". Start restarts round 1 at once (about 2 seconds from KO to fighting); B goes to the title.
- No timer. A normal clear takes 2 to 4 minutes.

## 2. Controls (also shown on the title)

| Input | Action |
|---|---|
| D-pad | Walk in 8 directions on the deck (up and down move in depth) |
| Double-tap left or right | Run |
| B | Punch. B, B, B chains jab, cross, rising uppercut (the third hit launches) |
| A | Kick. A, A chains snap kick, spinning heel kick (big knockback) |
| A + B together | Jump. In the air, A or B: flying kick (knocks down) |
| Run + B | Rush punch (launches) |
| Run + A | Sliding tackle (trips: knocks down low) |
| Hold B for 0.5 s, release | **Lantern Slam**: Bao leaps and pounds the deck; a shockwave launches every enemy near that depth |
| Start | Pause |

Mashing must work: B-mashing gives full combos, A+B mashing gives jump kicks. Presses are buffered (section 4), so a press slightly early still comes out.

## 3. Characters (all original)

| Name | Role | Look | Feel |
|---|---|---|---|
| **Bao** | Player | Small cook with two round hair buns, rolled sleeves, a red short jacket with white trim, cloth wrist wraps | Fast, crisp |
| **Skewer** | Thug | Lanky, spiky hair tied like a bundle of skewers, green apron | Slow wind-ups, long kick |
| **Tofu** | Thug | Short and round, bald with a forehead bandage, purple vest | Quick, rushes in |
| **Wok** | Boss | Big, chef's hat, thick moustache, black-and-orange apron | Heavy hits, shrugs off jabs, charge headbutt |

No headbands, school uniforms, gakuran or any look tied to an existing brawler. Names are food words, not taken from any game.

## 4. Hit feel (the acceptance core)

These are the tuning numbers to start from; the agent may tune them, and records the final values in the game's README.

| Technique | Detail |
|---|---|
| Hitstop | On every connect both attacker and victim freeze: light 4 frames, heavy 7, launcher 9, KO 22. During it the victim jitters ±1 px |
| Hit flash | Victim drawn with the FX palette (white/yellow) for 2 frames, then alternating each frame for the rest of the hitstop |
| Screen shake | Scroll offset, decaying: light 1 px for 4 frames, heavy 2 px for 8, slam 4 px for 16, KO 3 px for 20 |
| Knockback | Light: 1.0 px/frame, decaying. Heavy: 2.5 px/frame. Launch: up 3.5 px/frame with gravity 0.25, one bounce at half speed with a dust puff, then a slide |
| Wall bounce | An enemy flying into the screen edge bounces back with dust and a small shake |
| Juggle | A launched enemy can be hit again in the air, up to 3 juggle hits |
| Hitstun | Light 14 frames, heavy 20; knocked down: lie 40 frames, get up with 30 frames of blinking invulnerability |
| Particles | Impact star at the contact point (heavy), spark (light), dust (run start, landing, bounce, skid), sweat drops (heavy hit victim), circling stars over a downed or KO'd enemy, splinters (crate) |
| Damage popup | Small digits rise 16 px from the victim over 20 frames |
| Combo counter | "3 HITS!" on the HUD from 2 hits up, held 60 frames after the last hit |
| Sound | Whoosh on every swing (bigger for heavies), thud on light hit, crack on heavy, boom on launch, thump on bounce and land, crash plus jingle on KO, deep rumble on slam |
| Vibration (Link) | Haptic cues through `pc_haptic()`, section 16. (Version 1.0 used `pc_rumble()`: heavy hit or launch 6 frames, slam 12, enemy KO 10, Bao KO 30) |
| Input buffer | Attack and jump presses are kept 8 frames and fire at the first frame they are allowed (combo cancel window or end of recovery) |
| Generous boxes | Attack boxes reach 4 px past the drawn fist or foot; depth tolerance ±10 px |
| KO moment | Final hit of a round: 22-frame hitstop, screen flashes, victim launched high with a spin, "K.O.!" banner |

## 5. Enemy AI

- **Attack token:** only one enemy may attack at a time. The other circles at 48 to 72 px, shuffles in depth, taunts.
- The token holder lines up in depth, closes in and attacks after a reaction delay (round 1: 26 frames, round 2: 18, round 3: 12), then backs off.
- Enemies avoid standing in the same spot; they are knocked around by each other's launched bodies (a flying enemy hitting another staggers it).
- Wok: 3-hit combo and a running headbutt with a flash warning; light hits do not stagger him after the second in a row (he flashes and keeps coming); launchers, jump kicks and the slam always knock him down.
- AI randomness comes from a small generator that starts from the same seed every game. (The first plan seeded it from the frame counter when Start is pressed; PocketCart and Mesen count the frames before the title differently, so a run recorded on one did not replay on the other. With a fixed seed the same button presses always give the same fight, on every emulator.)

## 6. Props

- Each round starts with 2 wooden crates on the deck, drawn as background tiles on the 16 px grid. A hit turns a crate into a flying sprite that damages and launches the enemies it passes, then breaks into splinters. Half the crates drop a steamed bun (restores 24 HP), picked up by walking over it.
- Props are a "should": they ship if they do not hurt frame time or the sprite budget.

## 7. Screens

| Screen | Content |
|---|---|
| Title | Stage background, big "KNUCKLE LANTERN" logo and 灯笼擂台 in hand-drawn tiles, swinging lantern lights (palette cycle), "PRESS START" blinking, controls in 3 lines, "RUMBLE WITH POCKETCART LINK" when `pc_link` is set. Title music. Start goes straight to round 1 |
| Round card | Over the live stage, 90 frames: "ROUND 1" banner, the enemy names, then "FIGHT!" with a gong |
| Fight | HUD on rows 2 to 4: Bao's name and HP bar on the left, each enemy's name and HP bar on the right, combo counter. Crowd bobbing, lanterns glowing |
| Round clear | "K.O.!" moment, Bao's win pose, 120 frames, next round card |
| Victory | "YOU WIN!", results (time, best combo, damage taken), "START: PLAY AGAIN   B: TITLE". Victory jingle |
| Lose | "K.O." slow motion, "TRY AGAIN? START", lose jingle |
| Pause | "PAUSE" banner, music silent |

## 8. Art

- **Fighters:** 16 px wide body, about 32 px tall, chunky big-head proportions. Body frames are shared by all fighters; each fighter has its own head (16x16, 3 moods: normal, hurt, knocked out) and its own palette. The boss may use a wider body set if the tile budget allows.
- **Stage "Lantern Rooftop":** night sky with stars, a distant skyline with lit windows, strings of paper lanterns that glow in a palette cycle, stall awnings and banners with original words (e.g. "BAO BAO", "HOT SOUP", "NOODLES"), a crowd behind a railing that bobs (two alternating tile rows), and a plank deck with depth shading as the floor.
- **Title:** the stage with a big logo; 灯笼擂台 as four hand-drawn 16x16 characters.
- All art is drawn here, pixel by pixel, by a generator script in `art/`; nothing is traced or converted from existing art.

## 9. Sound

A small sound engine written for this game (the template has none). Four channels: pulse 1 lead, pulse 2 harmony/arpeggio, triangle bass, noise drums. Songs: title (festival feel, about 120 bpm), fight (driving, about 150 bpm), boss (variation of fight), round clear jingle, victory fanfare, lose jingle. Effects take over pulse 2 and/or noise briefly and the music resumes. No DMC samples (NES-PITFALLS 18). Melodies are composed here as note data; a second model reviews them for resemblance to known tunes (ORIGINALITY), and Lin listens after release.

## 10. Limits and budgets

| Limit | Plan |
|---|---|
| Program | 32 KB (NROM-256, the template since 2026-12-23). Keep a tenth free |
| Tiles | 256 background (font at `$20`-`$5F`), 256 sprite. The art generator removes duplicate and mirrored tiles |
| Sprites per line | **8, never raised.** A renderer with a per-line budget draws fighters first and drops effects (then, only in the worst case, an attack limb) rather than exceed 8 |
| Sprites total | 64: 3 fighters at up to 10 each, shadows, effects, popups |
| Frame time | Zero late frames in every run, the soak included. Hot paths (sprite building, collision) in assembly |
| RAM | Variables in `$0400`-`$06FF`; assembly modules keep their zero page use small (sound ≤ 16 bytes, renderer ≤ 16 bytes) |

### Why one against two

Each fighter is 16 px wide (2 sprites per line), 24 px in attack poses (3 sprites). Two fighters plus Bao use at most 6 to 9 sprites on a shared line; four fighters would use 8 to 12, leaving nothing for effects and forcing flicker on almost every exchange. One against two keeps every line at 8 or fewer with room for hit effects, and still gives the crowd-brawl feel because reinforcements walk in.

## 11. Link events

| Code | When |
|---|---|
| `$01` EV_TITLE | Title on screen |
| `$02` EV_START | A fight session starts (Start on the title, or play again / try again) |
| `$03` EV_WIN | "YOU WIN!" on screen |
| `$04` EV_LOSE | "TRY AGAIN?" on screen |
| `$10` | An enemy is knocked out |
| `$11` | A round is cleared |

## 12. Test runs (written before the code; `test/gates.json`)

| Run | What it proves |
|---|---|
| `boot` | Title shows, title music plays. Events `01` |
| `moves` | Start, round card, walk, punch combo, kick combo, jump kick, run, hold-and-release slam; a shot of each that connects (hit flash, impact star, shake visible). Sound on swings |
| `win` | A scripted path through all three rounds to "YOU WIN!", then play again. Events `01 02 10… 11 … 03 02` |
| `lose` | Start, then no input until Bao is knocked out; "TRY AGAIN?"; Start restarts. Events `01 02 04 02` |
| `pause` | Pause mid-fight is silent and resumes |
| `soak` | 7200 frames of mashing after the title |

Every run: zero late frames, at most 8 sprites on a line, repeatable, same result for every RAM fill. Then `pcart-portable` in Mesen.

## 13. Out of scope

Two players, story scenes, saving, more stages, throws and grabs, weapons other than crates.

## 14a. What comes from the genre, and what is new

| Element | Side | Where it comes from |
|---|---|---|
| One-screen arena, waves of enemies, HP bars, rounds | Mechanic | Common to the brawler genre |
| Walking in depth on a floor seen from above at an angle | Mechanic | Common to the genre |
| Punch and kick chains, run attacks, jump kicks, a charged special | Mechanic | Common to fighting and brawler games |
| Launch, juggle, bounce, knockdown, hitstun | Mechanic | Common to the genre |
| Hitstop, screen shake, hit flash, particles, damage numbers, input buffering | Technique | Common game-feel practice |
| Breakable props that drop food | Mechanic | Common to the genre |
| Title, characters, names, looks, faces | Expression | New: food-stall cooks and gangs on a night-market rooftop |
| Stage, palettes, crowd, lanterns, banner words | Expression | New, drawn here |
| Move names ("Lantern Slam") and all screen text | Expression | New, written here |
| Music and sound effects | Expression | New, composed here as note data |

## 14. Name check (ORIGINALITY), 2026-12-23

Run by a second model with web search and page fetches. Candidates: "Lantern Knockout", "Bonk Bazaar", "Knuckle Lantern", 灯笼擂台, 夜市擂台.

| Where | Query | Result |
|---|---|---|
| Web | "Knuckle Lantern" game | No game, toy or product with this name; only generic lantern games |
| Steam | search term "Knuckle Lantern" | 0 results |
| GitHub | repositories "Knuckle Lantern" | 0 repositories |
| Web | "Knuckle Lantern" with NES homebrew, itch, toy, trademark | No match |
| Web (Chinese) | "灯笼擂台" 游戏 | No game with this name; nearest are lantern puzzle games, none a brawler |
| Steam (Chinese) | search term 灯笼擂台 | 13 loose results, none with this name |
| GitHub | repositories 灯笼擂台 | 1 unrelated spam repository |
| IPONZ | Case search by title, headless browser, "KNUCKLE LANTERN" (all classes; matches either word) | 34 cases, none with both words. Nearest in game classes: KNUCKLE BEARS (class 28), Knuckle Draggers (41), BKFC Bare Knuckle Fighting Championships (41), LITTLE LANTERN (9, 41), SITE LANTERN (9, 41), LANTERN RICHES (28), GREEN LANTERN (9, 28) |
| IPONZ | "LANTERN" in classes 9, 28, 41 | 10 cases, as above; none is "Knuckle Lantern" or a fighting game |
| IPONZ | "KNUCKLE" in classes 9, 28, 41 | 6 cases, as above; none is "Knuckle Lantern" |
| WIPO Global Brand Database | branddb.wipo.int | **Not searched**: the search sits behind an "I'm not a robot" check, which an agent must not tick. Lin to search "KNUCKLE LANTERN" and 灯笼擂台 by hand |
| itch.io | search page | **Not retrieved** (the fetch returned the home page); covered only through web search |

Rejected: "Lantern Knockout" (leans on the "Lanterns" board-game brand and the generic "Knockout"), "Bonk Bazaar" (echoes an existing "Bonk" franchise), 夜市擂台 (crowded night-market game space and a TV show with similar wording). No candidate uses wording from a known fighting game's English or Chinese name.

**Chosen:** Knuckle Lantern / 灯笼擂台, id `knuckle-lantern`.

## 15. Build plan and file ownership

Three builders work in parallel against the contracts below. Only the gameplay builder works in this folder until the others deliver; art and sound are developed in scratch copies and copied in whole.

| Owner | Files |
|---|---|
| Art | `art/**` (the generator and its sources), `assets/bg.png`, `assets/sprites.png`, `src/gfx.s`, `src/gfx.h` |
| Sound | `src/sound.s`, `src/sound.h`, `src/music.s` |
| Gameplay | everything else in `src/`, `test/gates.json` |
| Lead | `SPEC.md`, `PROVENANCE.md`, `README.md`, `PLAYTEST.md`, release |

### 15.1 Graphics contract (`src/gfx.h`, written by the art generator)

Sprite parts use one format everywhere: a count `n`, then `n` records of 4 bytes: `dx` (signed, left edge of the 8x8 part relative to the anchor), `dy` (signed, top edge), `tile`, `attr`. `attr` keeps the console's flip bits (`$80` V, `$40` H) and `$20` (behind); its low two bits are `0` for "the owner's palette" or `3` for "the FX palette". Facing left, the renderer draws a part at `anchor_x - dx - 8` and toggles H.

```c
/* Body frames, shared by every fighter. Anchor: centre of the feet on the ground line; dy is negative upward. */
enum {
  FR_IDLE0, FR_IDLE1, FR_WALK0, FR_WALK1, FR_WALK2, FR_WALK3, FR_RUN0, FR_RUN1, FR_RUN2,
  FR_JAB, FR_CROSS, FR_UPPER_WIND, FR_UPPER, FR_KICK, FR_SPIN_WIND, FR_SPIN_KICK,
  FR_JUMP, FR_FALL, FR_AIR_KICK, FR_RUSH_PUNCH, FR_SLIDE, FR_CHARGE0, FR_CHARGE1, FR_SLAM_UP, FR_SLAM_DOWN,
  FR_HURT_HIGH, FR_HURT_LOW, FR_LAUNCHED, FR_TUMBLE, FR_DOWN, FR_GETUP, FR_WIN0, FR_WIN1, FR_TAUNT,
  FR_COUNT
};
/* Each body frame: head_dx, head_dy (signed, the head anchor relative to the body anchor), mood (0 normal,
   1 hurt, 2 knocked out, $FF no head), then n and the parts. */
extern const unsigned char * const gfx_body[FR_COUNT];      /* standard body */
extern const unsigned char * const gfx_body_big[FR_COUNT];  /* boss body; may point at gfx_body entries */

enum { HEAD_BAO, HEAD_SKEWER, HEAD_TOFU, HEAD_WOK, HEAD_COUNT };
/* gfx_head[head * 3 + mood]: n and parts, relative to the head anchor. */
extern const unsigned char * const gfx_head[HEAD_COUNT * 3];

enum {
  FX_IMPACT0, FX_IMPACT1, FX_IMPACT2, FX_SPARK0, FX_SPARK1, FX_DUST0, FX_DUST1, FX_DUST2, FX_SWEAT,
  FX_DIZZY0, FX_DIZZY1, FX_SHOCK0, FX_SHOCK1, FX_SHOCK2, FX_SHADOW, FX_CRATE, FX_SPLINTER, FX_BUN, FX_GLOW,
  FX_DIGIT0, FX_DIGIT1, FX_DIGIT2, FX_DIGIT3, FX_DIGIT4, FX_DIGIT5, FX_DIGIT6, FX_DIGIT7, FX_DIGIT8, FX_DIGIT9,
  FX_COUNT
};
/* n and parts, anchored at the effect's centre. */
extern const unsigned char * const gfx_fx[FX_COUNT];

/* Fighter colours: three colours each, written into sprite palette 0 (Bao), 1 or 2 (an enemy). */
enum { COL_BAO, COL_SKEWER, COL_TOFU, COL_WOK, COL_SKEWER2, COL_TOFU2, COL_COUNT };
extern const unsigned char gfx_fighter_cols[COL_COUNT][3];

extern const unsigned char gfx_pal_title[32];
extern const unsigned char gfx_pal_stage[32];   /* sprite palette 3 is the FX palette (white, yellow, orange) */

/* Compressed screens: 960 tiles + 64 attribute bytes. Call with the screen off. ppu_hi: $20 or $28. */
extern const unsigned char gfx_nt_title[];
extern const unsigned char gfx_nt_stage[];
void __fastcall__ gfx_load_nt(const unsigned char *data, unsigned char ppu_hi);

/* HUD tiles (background). The HP bar is 4 HP per step: BAR0 empty to BAR4 full. */
#define GFX_T_BAR0 ...   /* and BAR1..BAR4, BAR_L, BAR_R end caps */
/* Big banner font, two tiles tall: for ASCII c in $20..$5F, tiles gfx_big_top[c-$20] over gfx_big_bot[c-$20];
   0 where a letter is not drawn. Must cover: A C D E F G H I K L N O P R S T U W Y ! . ? 1 2 3 and space. */
extern const unsigned char gfx_big_top[64], gfx_big_bot[64];

/* Crowd animation: GFX_CROWD_ROWS (1 or 2) rows of 32 tiles from GFX_CROWD_ROW, two versions to alternate.
   The engine writes at most one row per frame. */
#define GFX_CROWD_ROW ...
#define GFX_CROWD_ROWS ...
extern const unsigned char gfx_crowd_a[], gfx_crowd_b[];

/* Banner band: two rows from GFX_BANNER_ROW in a palette that never cycles, where the big font reads well.
   gfx_banner_restore holds the stage's 64 tiles for that band, to put back after a banner. */
#define GFX_BANNER_ROW ...
extern const unsigned char gfx_banner_restore[64];

/* Title: the engine blinks "PRESS START" (11 tiles) at GFX_TITLE_PROMPT_COL/ROW and writes the Link line
   (up to 28 tiles, centred) on GFX_TITLE_LINK_ROW only when pc_link is set. Everything else is in gfx_nt_title. */
#define GFX_TITLE_PROMPT_COL ...
#define GFX_TITLE_PROMPT_ROW ...
#define GFX_TITLE_LINK_ROW ...

/* Lantern glow: rewrite colours 1..3 of background palette GFX_LANTERN_PAL with each step in turn. */
#define GFX_LANTERN_PAL ...
#define GFX_LANTERN_STEPS ...
extern const unsigned char gfx_lantern_cycle[][3];

/* Crates on the deck: 2x2 background tiles, drawn in the floor's palette. The floor between columns
   GFX_FLOOR_COL0..GFX_FLOOR_COL1 and rows GFX_FLOOR_ROW0..GFX_FLOOR_ROW1 repeats gfx_floor_pat, so the
   engine can restore it: tile at (col,row) = gfx_floor_pat[(row & 3) * 4 + (col & 3)]. */
#define GFX_T_CRATE_TL ...   /* and _TR, _BL, _BR */
extern const unsigned char gfx_floor_pat[16];
```

Screen layout of the stage (rows of 8 px): rows 0-1 sky outside the safe area; rows 2-4 HUD over sky (plain, palette 0, text colour 3); rows 5-11 skyline, lanterns, banners; rows 12-14 crowd and railing; rows 15-27 deck (Bao's feet from y 132 to 216); rows 28-29 deck edge. Banner text is drawn by the engine in the banner band and restored afterwards from `gfx_banner_restore`. Text uses the small font at `$20`-`$5F` in colour 3 of palette 0.

Tile budget the art aims at (after removing duplicates and mirror images): sprites about 150 body, 40 heads, 50 effects, props and digits, with at least 10 free; background about 64 font, 52 big font, 7 HUD, the rest for the stage and the title, with at least 8 free. Sprite palettes: 0 Bao, 1 and 2 the two enemies on screen (loaded from `gfx_fighter_cols` when one walks in), 3 effects. Each fighter palette is outline, skin, outfit, so a fighter is drawn in three colours.

### 15.2 Sound contract (`src/sound.h`)

```c
enum { SONG_NONE, SONG_TITLE, SONG_FIGHT, SONG_BOSS, SONG_CLEAR, SONG_WIN, SONG_LOSE };
enum { SFX_WHOOSH, SFX_WHOOSH_BIG, SFX_HIT, SFX_HIT_HEAVY, SFX_LAUNCH, SFX_BOUNCE, SFX_LAND, SFX_KO,
       SFX_SLAM, SFX_CHARGE, SFX_CRATE, SFX_PICKUP, SFX_MENU, SFX_START, SFX_FIGHT, SFX_PAUSE, SFX_COUNT };
void snd_init(void);
void snd_update(void);                           /* once per frame, right after pc_frame() */
void __fastcall__ music_play(unsigned char song); /* SONG_NONE stops; CLEAR, WIN and LOSE play once */
void __fastcall__ sfx_play(unsigned char id);
void __fastcall__ snd_pause(unsigned char on);    /* on: total silence until off */
```

The game never calls `pc_beep()` once the sound engine is in.

## 16. Version 1.1.0: haptic cues and cheats, 2026-12-23

The fight does not change. Without cheats the same button presses give the same fight as 1.0, so the recorded runs of 1.0 still play and their event lists stay as they were.

### 16.1 Haptic cues

The game says what happened, and `game.json` says how it feels, so patterns can be tuned without touching the ROM.

| Cue | Moment |
|---|---|
| `HAPTIC_LIGHT` | A light hit by Bao lands |
| `HAPTIC_HEAVY` | A heavy, launching or knockdown hit by Bao lands |
| `HAPTIC_SLAM` | The Lantern Slam hits the deck, whether or not it hits anyone |
| `HAPTIC_KO` | An enemy is knocked out, by anything |
| `HAPTIC_BOSS` | Round 3 comes on screen with Wok walking in |
| `HAPTIC_PICKUP` | Bao eats the bun |
| `HAPTIC_HURT` | Bao takes a hit and stays up |
| `HAPTIC_WIN` | A round is cleared; "YOU WIN!" |
| `$10` `HAPTIC_BAO_DOWN` | Bao is knocked out |

- Bao's side sends at most one cue a frame. One kick can hit two enemies and one slam can launch both, so `fight.c` keeps the strongest cue of the frame and sends it once. The standard codes 1 to 4 already rise in strength, so the larger code wins.
- Crates and flying enemies that hit someone send nothing by themselves; Bao's own blow was already felt.

### 16.2 Cheats

| Switch | Cheat | Rule |
|---|---|---|
| 0 | `iron-bao` | A hit on Bao does 0 damage; hitstop, flinching and knockdowns stay. "Damage taken" on the results card counts what he really lost |
| 1 | `one-punch` | Any hit on an enemy empties its health. The damage number still shows the move's own damage |
| 2 | `boss-now` | A new game starts at round 3 |

**Why switches and not codes that poke the game's variables.** A code that holds Bao's health at 96 would name an address that moves with the next build, and would fight the game's own writes. The runtime's cheat switches have fixed addresses (`$03F8` to `$03FF`) and the game reads them where the rule belongs. They fall back to 0 within a frame, so a cheat can go off in the middle of a fight and leaves nothing behind.

`boss-now` is read only in `game_start`: changing the round during a fight would mean tearing the fight down.

### 16.3 Runs added

| Run | What it proves |
|---|---|
| `bun` | A crate drops the bun, Bao eats it, one pickup cue |
| `cheat-iron-bao` | The presses of `lose`, past the moment Bao is knocked out there: no lose event |
| `cheat-one-punch` | The first jab of `moves` is a knockout, at frame 153; `moves` has no knockout at all |
| `cheat-boss-now` | Start, three knockouts with no round cleared before them, then the win |

## 17. Version 2.0.0: a stage with depth, the Lantern Whirl and weapons, 2026-12-23

Asked for by Lin (through Muse, 2026-12-23): the scene "cooler and eye-catching", an "HD-remaster feel", a scene that "can be 3D" within what the console can do, the core fight unchanged, a jump attack that spins, weapons to pick up, "modern style without losing retro classic". It stays a plain ROM: no emulator-side picture layer.

Where the budget forces a choice, the order is: the stage with depth, then the whirl, then weapons, then extra character animation.

### 17.1 The cartridge

Version 1 filled mapper 0: 10 sprite tiles and 8 background tiles free, and no way to change the scroll part-way down the screen without spending the whole frame waiting. Version 2 moves to **mapper 4 (MMC3)**, the board most late Famicom games used. It is still an ordinary ROM that every emulator and flash cartridge runs.

| Part | Use |
|---|---|
| Program | 64 KB in eight 8 KB banks. The last 32 KB (banks 4 to 7) is the "home" image, mapped at `$8000`-`$FFFF` for the whole run, so C code needs no bank switching. Banks 0 to 3 are "far" data (packed screens first), mapped at `$8000` only by routines in the `FIXED` segment, which the linker keeps in the last bank |
| Tiles | CHR-ROM in 1 KB banks. Background table at `$0000`: slot 0 (`$0000`, 2 KB, tiles `$00`-`$7F`) always holds the **common** bank (fonts, HUD, plain fills, rails); slot 1 (`$0800`, 2 KB, tiles `$80`-`$FF`) is switched **per band of the screen**. Sprite table at `$1000`: four 1 KB slots. Sprites stay 8x8 |
| Mirroring | Vertical: two screens side by side, a 512 px wide picture |
| Scanline counter | Splits the screen: each band of the stage gets its own horizontal scroll and its own slot 1 bank |

Rules that keep the splits clean on PocketCart, in Mesen and on a console:

- Background tiles only from `$0000`, sprite tiles only from `$1000`, or the counter miscounts on real boards.
- The counter is armed in the vertical blank after every write to the picture unit is done, and switched off by the last split of the frame.
- A split disturbs exactly one scanline: the one just above the band's first line. Measured on PocketCart and in Mesen over 639 stress frames, late frames included, nothing else ever differed from the ideal picture.
- A split that changes the slot 1 bank lands inside a **separator row**: one whole row of 8 px that uses only common-bank tiles, the same tile in every column, with one palette along the row (plain fills, rails, ledges). The band table gives the first line of that row; the scene code asks the runtime for the split 4 lines lower, so the disturbed scanline sits in the middle of the row.
- A split that changes only the scroll lands on a **seam**: the last scanline of the row above is the same in every column. The art keeps the first scanline of the row below empty too, as a spare.
- Scrolling the picture up or down does not move the splits, so the stage only ever shakes sideways.

### 17.2 The stage has depth

The fight's own coordinates do not change: `f_x` runs from `X_MIN` 24 to `X_MAX` 232, depth from `Y_MIN` 136 to `Y_MAX` 214, and every hit box, AI distance and wall stays as it was. What changes is where things are drawn.

- **Camera.** One number, `cam`, from -24 to +24 px. It follows the middle of the fighters on screen (their mean `f_x` minus 128, scaled and clamped) and moves at most 1 px a frame, so nobody is ever pushed off screen. Screen shake is added on top.
- **Bands.** The picture is cut into horizontal bands. A band with weight `w` (0 to 255) is scrolled by `cam * w / 256`. The sky barely moves, the stalls and lanterns a little, the crowd more, and the floor is cut into several bands whose weight grows toward the bottom of the screen. As the brawl drifts across the deck the floor shears like a real floor seen from above and the layers behind slide at their own speeds.
- **World offset.** The stage is drawn 32 px to the right of the screen: world x = fight x + 32. A band's scroll is `32 + cam * w / 256`, so it stays between 8 and 56 and never needs the second screen's select bit. The first screen holds world columns 0 to 31, the second holds columns 32 to 39; columns 1 to 38 can come into view.
- **Floor weight.** At scanline `y` on the deck (120 to 239) the weight is `96 + (y - 120) * 4 / 3`: 96 at the far edge, 255 at the near edge. A floor band uses the weight of its middle line. Sprites use the weight of the 8 px row their feet (or, for an effect, its centre) are on, so fighters stay planted on the floor as it shears.
- **The HUD** (rows 0 to 4) is its own band with scroll 0 and does not shake.
- **Tiles that move by themselves.** A band may have several frames of its slot 1 bank; the engine steps through them on a clock. Lantern strings sway, signs blink, steam rises and the crowd bobs without a single tile being rewritten. The crowd's old row rewriting goes away.
- **Colours that move.** The palette cycles stay and grow: lantern glow, plus a neon flicker.
- **Rush.** For a knockout, a slam and the last hit of a whirl the engine swaps every band above the deck to the **rush bank** for a few frames: 128 tiles that are all speed lines, so the whole backdrop turns into streaks in the stage's own colours, with the backdrop flash that is already there. No tile is rewritten and it costs no sprites.
- **Crates** stay background tiles on the 16 px grid of the deck. Their columns move 4 to the right with the world offset. A crate sits inside one floor band or across a seam; its tiles follow the seam rule (first scanline of each of its two rows is colour 0).
- **Not done, and why.** Fighters are not scaled by depth: that needs a second, smaller set of every body frame, and the sprite table is full. Depth is told by the shear, the shadow and who is drawn in front.

### 17.3 Title

A showpiece for the same engine. The logo band stands still; behind and below it the night market scrolls by in layers at different speeds (far skyline slowest), wrapping around the 512 px picture, with the tile animation and palette cycles running. Title bands carry a **speed** (sixteenths of a pixel a frame) where stage bands carry a camera weight. "PRESS START" and the Link line are written by the engine into a band that stands still. The controls stay as at most two short lines.

### 17.4 The Lantern Whirl

- **Input:** in the air, **B** (alone or with A) starts the whirl; **A** alone is still the flying kick. One whirl per jump.
- Bao tucks and spins for up to 28 frames or until he lands. Gravity is cut to 40% for the first 16 frames (hang time). Left and right drift him 1 px a frame.
- It hits on both sides every 7 frames, up to 4 hits, within 22 px in x and 12 px in depth. Hits 1 to 3: 3 damage, light hitstop, the victim is popped up a little and can be hit again (the whirl may add 2 juggle hits beyond the normal limit). The 4th hit, or the hit on the frame he lands: 8 damage, heavy, launches away, with the rush backdrop for 8 frames.
- Landing recovery: 12 frames in which he can be hit.
- Against Wok hits 1 to 3 count as light hits; the last one knocks him down.
- Sound: a rising whoosh per hit (`SFX_WHIRL`). Haptics: cue `$11` on hits 1 to 3, `HAPTIC_HEAVY` on the last.
- **Enemies answer it.** From round 2 an enemy that sees the whirl start may step back out of reach (chance 25% in round 2, 45% in round 3) and, if it holds the attack token, strike during the landing recovery. Tofu has a short whirl of his own from round 2 (2 hits, no hang time), used now and then when he holds the token at middle range.

### 17.5 Weapons

Two, with different feels. At most two weapon objects exist at once.

| | Rolling pin | Frying pan |
|---|---|---|
| Swing (B) | Fast two-swing chain, 7 then 9 damage, the second knocks down. Reach 12 px past a punch | One slow heavy swing (10 frames of wind-up), 14 damage, launches. Reach 10 px past a punch |
| Thrown | Flies flat at 4 px a frame, 12 damage, knocks down the first enemy it meets, then drops | Flies spinning, 16 damage, launches, bounces off the first enemy and can hit a second |
| Hits before it breaks | 5 | 3 |
| Sound and feel | Wooden knock | A loud clang (`SFX_CLANG`), haptic cue `$12` |

- **Where they come from.** Round 1 starts with a pin on the deck, round 2 with a pan, round 3 with both. Of each round's two crates one drops a bun and the other a weapon.
- **Picking up** is automatic: Bao takes a weapon by walking over it with empty hands. `SFX_PICKUP`, `HAPTIC_PICKUP`.
- **Armed controls.** B swings. A still kicks. In the air B is still the whirl. **Hold B and release throws the weapon** (the Lantern Slam needs empty hands). A thrown weapon loses one hit of life and can be picked up again where it lands.
- **Losing it.** A heavy hit, a launch or a knockdown makes the holder drop the weapon; it lands nearby for anyone to take. Light hits do not. At zero hits left it breaks into splinters (`SFX_BREAK`).
- **Enemies use them too.** An unarmed Skewer or Tofu without the attack token and within 64 px of a free weapon may go and take it (chance per decision 20%, 40%, 60% by round). Armed, its strike is a telegraphed swing (the weapon is raised and flashes for 14 frames): 10 damage with the pin, 14 with the pan and a knockdown. Enemies do not throw. Wok never takes a weapon.
- **HUD.** While Bao is armed a small picture of the weapon and its hits left sit beside his health bar.
- Hit boxes stay generous: a swing reaches 4 px past the drawn weapon, depth tolerance 12 px.

### 17.6 Balance

A recorded win took 52 seconds and an idle player lasted 72. Aim: a good recorded clear of 1:30 to 2:00, a first clear of 3 to 5 minutes, an idle player out within about a minute. Retry stays as fast as it was.

- Round 1: three Skewers (two, then one walks in). Round 2: Tofu and Skewer, then a Tofu, then a Skewer. Round 3: Wok and Skewer, then a Tofu, then a second Tofu.
- Enemy health up by about a sixth; Wok's by a quarter.
- Reaction delay 22, 15 and 10 frames by round (was 26, 18, 12), and the token is handed on sooner.
- Bao's health and the buns do not change. These are starting numbers; the final ones go in the README.

### 17.7 Haptics, events, cheats

- New cues: `$11` whirl hit, `$12` pan hit. Bao's side still sends one cue a frame; the order of strength is KO, slam, heavy, pan, whirl, light.
- Events do not change.
- The three cheats keep their switches and meanings. A fourth: switch 3, `pan-in-hand` (`03FB:01`): Bao starts every round holding a frying pan that never breaks, and gets it back when he drops it.

### 17.8 Limits

| Limit | Plan |
|---|---|
| Frame time | Zero late frames in every run; worst frame at most 28,500 of 29,780. A split costs 79 cycles (the last 67), so the stage's eight cost about 620 a frame. The split list is rebuilt only on a frame where the camera, the shake, a tile frame or the rush changed |
| Tiles | 128 KB of CHR-ROM: 33 background banks of 2 KB (common, sky, market, deck, logo, title, rush and their frames) and 4 KB of sprites |
| Sprites per line | 8, never raised. A held weapon is 1 sprite per line. Big bursts are at most 32 px wide, short, and dropped before a fighter's sprites |
| Sprite tiles | 256 at a time. New: whirl frames, two weapons, larger bursts, a whirl ring, a speed streak. `gfx_spr_slots` may give a round its own bank in a slot if that is what makes room |
| Program | The home image keeps a tenth free; packed screens move to a far bank |

### 17.9 Graphics contract for version 2

`src/gfx.h` includes `gfx_bg.h` and `gfx_spr.h`. Each half is written by its own generator, with `gfx_bg.s` and `gfx_spr.s`.

**Tile sheets.** `assets/chr/<name>.png`, 128 px wide (16 tiles), any height that is a multiple of 32 px (each 32 px is one 1 KB bank), four greys. The build joins them in name order and writes `build/chr.inc` and `build/chr.h` with one symbol a sheet: `CHR_<NAME>`, the sheet's first 1 KB bank number (name in capitals, `-` becomes `_`). Background sheets are named `bg-*` and are whole 2 KB banks (height a multiple of 64 px); sprite sheets are named `spr-*`. A sheet with several animation frames stacks them: frame `f` of a 2 KB bank is at `CHR_<NAME> + 2 * f`.

**Background side (`gfx_bg.h`).**

```c
/* A band of the screen. line: its first scanline. The first band of a list starts at line 0.
   move: on the stage a camera weight 0..255; on the title a speed in sixteenths of a pixel a frame.
   bank: 1 KB bank number for slot 1 in this band, or $FF for "as the band above".
   frames, rate: bank + 2 * ((clock / rate) % frames). frames 1 = still. */
#define GFX_BAND_BYTES 5      /* line, move, bank, frames, rate */
#define GFX_STAGE_BANDS ...   /* at most 10 */
#define GFX_TITLE_BANDS ...   /* at most 10 */
extern const unsigned char gfx_stage_bands[], gfx_title_bands[];
#define GFX_STAGE_ABOVE_DECK ...  /* bands before the first deck band; these take the rush bank */
#define GFX_BANK_COMMON ...       /* slot 0, always */
#define GFX_BANK_RUSH ...         /* slot 1 during a rush */
#define GFX_RUSH_FRAMES ...       /* 1 or 2 */

/* Packed screens, in a far bank: 960 tiles + 64 attribute bytes each. _a is the first screen, _b the second. */
extern const unsigned char gfx_nt_stage_a[], gfx_nt_stage_b[], gfx_nt_title_a[], gfx_nt_title_b[];
#define GFX_NT_FAR_BANK ...

extern const unsigned char gfx_pal_title[32], gfx_pal_stage[32];
/* Palette cycles: pal (0..3 background palette), steps, rate (frames per step), then steps * 3 colours. */
#define GFX_STAGE_CYCLES ...
#define GFX_TITLE_CYCLES ...
extern const unsigned char * const gfx_stage_cycles[], * const gfx_title_cycles[];

#define GFX_WORLD_X0 32
#define GFX_DECK_LINE0 120
#define GFX_DECK_W0 96
```

Kept from version 1 with the same meaning: the HUD bar tiles, `GFX_T_BLANK`, the big banner font (`gfx_big_top`, `gfx_big_bot`), `GFX_BANNER_ROW` and `gfx_banner_restore` (the first screen's 64 tiles of that band, columns 0 to 31), the title prompt and Link rows, `GFX_T_CRATE_*`, `gfx_floor_pat` and the `GFX_FLOOR_*` box (in tile columns of the first screen). Gone: `gfx_crowd_a`, `gfx_crowd_b`, `GFX_CROWD_*`, `gfx_lantern_cycle` and `GFX_LANTERN_*` (bands and cycles replace them), `gfx_nt_stage`, `gfx_nt_title`.

Stage layout: rows 0-4 HUD over plain sky (common bank only); then sky and skyline; stalls, lanterns, signs and the banner band; crowd and railing; rows 15-29 the deck. The exact rows are the art's choice and are told through the band table.

**Sprite side (`gfx_spr.h`).** The part format, `gfx_body`, `gfx_body_big`, `gfx_head`, `gfx_fx` and `gfx_fighter_cols` keep their meaning. Added:

```c
/* After FR_TAUNT, before FR_COUNT. An entry may point at an existing frame's data where no new art is drawn. */
FR_WHIRL0, FR_WHIRL1,          /* tucked spin, two poses; the engine also flips facing every few frames */
FR_SWING_WIND, FR_SWING,       /* weapon raised, weapon through */
FR_THROW,
/* After FX_DIGIT9, before FX_COUNT. */
FX_BURST0, FX_BURST1, FX_BURST2,   /* 32 px hit burst, three steps */
FX_RING0, FX_RING1,                /* whirl ring around the fighter */
FX_STREAK,                         /* 16 px speed streak */
FX_ICON_PIN, FX_ICON_PAN,          /* 16x8 HUD pictures */

enum { W_PIN, W_PAN, W_COUNT };
enum { WP_GROUND, WP_UP, WP_FWD, WP_DIAG, WP_DOWN, WP_COUNT };
/* n and parts for a weapon in a pose, anchored at the grip; a pose is at most 3 sprites and 1 per scanline
   upright, 2 lying flat. Thrown weapons cycle UP, DIAG, FWD, DOWN. */
extern const unsigned char * const gfx_weapon[W_COUNT * WP_COUNT];
/* Where the hand is in each body frame: dx, dy from the body anchor, and the weapon pose to draw there
   ($FF: draw no weapon in this frame). */
extern const signed char gfx_hand[FR_COUNT][3];
extern const signed char gfx_hand_big[FR_COUNT][3];
/* The 1 KB bank for each sprite slot: [0] title, [1..3] rounds 1 to 3. */
extern const unsigned char gfx_spr_slots[4][4];
```

### 17.10 Sound contract for version 2

Added after `SFX_PAUSE`: `SFX_WHIRL`, `SFX_SWING`, `SFX_KNOCK` (pin hit), `SFX_CLANG` (pan hit), `SFX_BREAK`, `SFX_THROW`.

### 17.11 Runs for version 2

Every run is recorded again, because the fight is tuned. Kept: `boot`, `moves`, `win`, `lose`, `pause`, `soak`, `bun`, the three cheat runs. Added:

| Run | What it proves, with a screenshot of each |
|---|---|
| `title` | Two shots some seconds apart: the layers have moved against each other and the tiles have changed |
| `camera` | The stage at rest, then with the fight on the far left and the far right: the floor shears and the layers slide |
| `whirl` | Jump, B: several hits on one enemy, the last one with the rush backdrop, then the landing recovery. Cue `$11` |
| `weapon` | Pick up the pin, swing twice, throw it; pick up the pan, swing; a weapon breaks. Cue `$12` |
| `cheat-pan-in-hand` | Bao starts armed and the pan outlasts its three hits |

### 17.12 Who owns what in the version 2 build

| Owner | Files |
|---|---|
| Engine | `cfg/`, `tools/` (both equal to the game maker's `nes-mmc3` template), `src/runtime.s`, `src/pcart.*`, `src/chr.s`, `src/scene.s` and `src/scene.h` (camera, bands, bank clock, cycles, rush, far loader), the shift in `src/render.s`, the stage and title parts of `src/main.c` |
| Scene art | `art/make-bg.mjs` and the background modules, `assets/chr/bg-*.png`, `src/gfx_bg.s`, `src/gfx_bg.h`, `art/make-cover.mjs`, `assets/cover.png` |
| Sprite art | `art/make-spr.mjs` and the sprite modules, `assets/chr/spr-*.png`, `src/gfx_spr.s`, `src/gfx_spr.h` |
| Gameplay | `src/fight.c`, `src/weapon.c`, `src/hot.s`, `src/game.h`, `src/sound.s`, `src/sound.h`, `src/music.s`, the fight parts of `src/main.c`, `test/gates.json` |
| Lead | `SPEC.md`, `src/gfx.h`, `game.json`, `README.md`, `PROVENANCE.md`, `PLAYTEST.md`, release |

### 17.13 As built: where the numbers ended

Tuning against scripted players moved some of the numbers above. Where this section and 17.4 to 17.6 differ, this section is what the game does.

**Lantern Whirl**

- Hits land on frames 3, 10, 17 and 24 of the spin; if Bao lands early, the last hit comes on landing. Damage 3, 3, 3, then 8 with a fling. Reach is 28 px each side (22 felt too tight), depth 12. It breaks crates.
- Enemies other than Wok step out of it 0, 64 or 115 times in 256 by round, then punish the landing.
- Tofu's whirl, from round 2, at 40 to 60 px: a 10-frame crouch, then 4 damage, then 7 with a knockdown.

**Weapons**

| | Rolling pin | Frying pan |
|---|---|---|
| Hits before it breaks | 5 | 3 |
| Bao's swing | 7, then 9 on the second | 14, launches, 10 frames of wind-up |
| Reach | 46 px | 44 px |
| Thrown | 12, knocks down | 16, launches, bounces towards the other enemy |
| Enemy swing, after a 14-frame flashing warning | 10, heavy | 14, knocks down |
| Lies on the deck at the start of | rounds 1 and 3 | rounds 2 and 3 |
| Dropped by a crate in | round 2 | rounds 1 and 3 |

- A crate drops no weapon while two are already out. Weapons do not carry over between rounds.
- To throw, keep B held for at least 14 frames until Bao winds up, then let go. The press itself always swings first; with the pan that means holding through its 33-frame swing.
- Pickup box: 13 px each side, 10 in depth. An unarmed Skewer or Tofu goes for a weapon within 80 px, 51, 102 or 153 times in 256 per decision by round.
- The rush backdrop runs for 8 frames on the whirl's last hit, 10 on a slam, 14 on a knockout and 24 on the final one.

**Balance**

- Health: Bao 96, Skewer 58 (was 40), Tofu 46 (was 32), Wok 180 (was 112). That is more than 17.6 planned; the length goal needed it. Skewer's poke and kick do 5 and 7 (were 6 and 8).
- Enemies per round: 3, 4, 4. Reaction 22, 15 and 10 frames; pause between enemy turns 64, 22 and 12 frames; back-off 40, 32 and 26.

| Scripted player | Result |
|---|---|
| Uses every move (the recorded win) | Wins in 1:34 with 51 damage taken |
| Only the moves of version 1 | Wins in 1:35 with 30 health left |
| Slower | Loses in round 3 at 1:50 |
| Beginner: no slam, whirl or weapons | Loses in round 3 at 1:34 |
| Idle | Knocked out at 1:00 |

No person has played this balance yet; `PLAYTEST.md` is where that verdict goes.

### 17.14 Originality of the additions

Section 14a still holds. What version 2 takes from the genre and the console: weapons that lie on the floor and can be swung, thrown and knocked out of a hand; a spinning attack in the air; bands of the screen that scroll at different speeds. What is this game's own: the rolling pin and the frying pan as a cook's weapons, every frame of the whirl, the swings and the bursts, the rooftop with its ring, signs, crowd and skyline, the title screen and the cover. No name, sprite, sound, screen layout or number comes from another game.

## 18. Version 2.1.0: chain skills, 2026-12-23

Hits in a row on enemies now pay out. The counter that was a small line of text becomes the centre of the fight: at 8, 16 and 24 hits a skill goes off by itself, each bigger than the last. No new button, and the moves, rounds, enemies and weapons of 2.0.0 stay as they are. Numbers below are where tuning starts; 18.11 will record where they end.

### 18.1 The chain

- **What counts.** Each enemy struck by a blow that Bao caused adds one: punches, kicks, the Lantern Slam, every hit of the Lantern Whirl, weapon swings, a thrown weapon, a crate or an enemy that Bao sent into another enemy. One blow that strikes two enemies adds two. A blow on an enemy who is already out adds nothing.
- **What does not count.** Damage done by a skill adds nothing, so one skill cannot feed the next; it restarts the window instead. Enemies hitting each other add nothing.
- **The window.** 90 frames (1.5 s) from the last counted hit. It does not run during hitstop or while a skill is playing.
- **What ends it.** Bao takes a hit that hurts him (a hit while he is invulnerable does not count); the window runs out; a round starts; the Lantern Festival ends (the chain is spent and starts again from nothing).
- **Skills.** Each threshold fires once per chain. Reaching it is the trigger: the skill starts on the next frame, whatever Bao is doing, and he keeps full control while it plays.
- Enemies have no chain and gain nothing.

### 18.2 The three skills

| | 8 hits | 16 hits | 24 hits |
|---|---|---|---|
| Name | LANTERN BURST 灯笼爆 | STEAM BLAST 蒸笼爆 | LANTERN FESTIVAL 灯会 |
| What happens | Bao's lantern bursts: a ring of flame runs out from him | Every steamer in the market blows at once: the backdrop turns to steam | The sky fills with lanterns and fireworks and lantern bombs rain on the deck in four volleys, 24 frames apart |
| Who is hit | Enemies within 72 px to either side, on any floor strip | Every enemy on screen | Every enemy on screen, every volley |
| Damage | 10 | 16 | 8 a volley, 32 in all |
| Reaction | Knocked back and down, away from Bao | Launched high; a held weapon drops | Staggered by volleys 1 to 3, launched by the last |
| Wok | Half damage (5), staggered, not knocked down | Half damage (8), staggered, not knocked down | Half damage (4 a volley), knocked down only by the last volley |
| Bao cannot be hurt for | 40 frames | 60 frames | The whole skill and 10 frames after (about 110) |
| Hitstop, shake | 8 frames, 10 frames | 12 frames, 16 frames | 4 frames a volley, 14 on the last; a shake on each |
| Backdrop | Rush backdrop 10 frames, backdrop flash | Steam backdrop 30 frames, white flash | Festival sky and market for the whole skill, a flash on each volley |
| Sprites | The flame ring, from the hit-effect sprites | Steam puffs over each enemy | Lantern bombs: at most 6 in the air, staggered so no line holds more than 8 sprites |
| Sound | `SFX_BURST` | `SFX_STEAM` | `SFX_FEST`, and a boom on each volley |
| Cue | `$13` | `$14` | `$15`, and the heavy cue `$02` on volleys 2 to 4 |
| Banner | `LANTERN BURST!` | `STEAM BLAST!` | `LANTERN FESTIVAL` |

- A skill may land the blow that knocks an enemy out, the Wok included. A knockout by a skill still sends event `$10` and plays the knockout as 2.0.0 does.
- A skill hits an enemy who is lying down (he bounces) but not one who is already out.
- Hits Bao lands during the Burst and the Blast still count. During the Festival the counter is held, and when the last volley has landed the chain goes back to nothing.
- A skill that is due while another is still playing waits for it to finish.

### 18.3 The counter on screen

The player's name and health bars move up one row (names row 1, bars row 2), which frees rows 3 and 4 for the chain. From two hits it shows:

- the count in the big font, two rows tall;
- `HITS` and, beside it, the next threshold and its skill (`>8 BURST`, `>16 STEAM`, `>24 FEST`), so the screen itself says what the chain is for;
- a bar that drains as the window runs out and is full again on every hit.

Every counted hit pops a spark on the count; from 8 hits the spark is the larger burst. Reaching a threshold flashes the backdrop and puts the skill's name on the banner (18.2), in the big font, for about 50 frames, then clears so the backdrop shows. If the scene art delivers the hanzi block (18.6), the banner is the short English name and the Chinese name together: `BURST 灯笼爆`, `STEAM 蒸笼爆`, `FESTIVAL 灯会`; without it the banner is English and the Chinese names live in the package text. One HUD job a frame, as before; the count is drawn first.

The results screen keeps its best chain.

### 18.4 Sound and cues

- Every counted hit from the second plays a short tick over the hit sound. Its pitch climbs a five-note scale with the count and stops climbing at 24.
- Three skill sounds, each its own shape: a whoosh into a boom (Burst), a rising hiss into a thump (Blast), a whistle and a spread of booms (Festival).
- Cues: `$13` Burst `[25, 20, 60]`, `$14` Blast `[30, 25, 30, 25, 90]`, `$15` Festival `[40, 30, 40, 30, 40, 30, 200]`. A skill's cue beats every other cue of its frame.
- Events do not change.

### 18.5 The fifth cheat

Switch 4, `endless-combo` (`03FC:01`), "Endless Combo" / 连击不断: the chain never ends by time and never ends when Bao is hit. It still starts again after a Lantern Festival and at the start of a round.

### 18.6 Graphics contract for 2.1.0

Nothing that exists moves: no tile index, table or constant of 2.0.0 changes.

**Scene art** adds to `src/gfx_bg.h` and its banks:

| Name | What it is |
|---|---|
| `GFX_BANK_STEAM`, `GFX_STEAM_FRAMES` (2) | A steam backdrop used exactly as the rush backdrop is: on the sky, market and crowd bands, all on the market band's scroll. White and pale billows rising, readable as steam at a glance |
| `GFX_BANK_FEST_SKY`, `GFX_BANK_FEST_MARKET`, `GFX_FEST_FRAMES` | The sky and market banks redrawn for the festival, tile for tile in the same places: a sky full of rising lanterns and bursting fireworks, a market with every lantern and sign at full glow. At least 2 frames each |
| `gfx_pal_fest[16]`, `gfx_pal_steam[16]` | The four stage background palettes while each backdrop shows. The deck palette may change too if that sells the light |
| `GFX_HANZI_BASE`, `GFX_HANZI_COUNT` | Optional. Five 16x16 glyphs, four tiles each, in the order 灯 笼 爆 蒸 会, at the same tile indices in every bank the sky band can show (sky frames, rush, steam, festival sky). Leave both names out if any of those banks lacks the room |
| Title | One line that fits the screen: `CHAIN HITS FOR SKILLS` |

**Sprite art** adds to the end of the `FX_` list in `src/gfx_spr.h`, inside the 11 free sprite tiles:

| Name | What it is |
|---|---|
| `FX_LBOMB0`, `FX_LBOMB1` | A falling lantern bomb, 16x16, two frames (lit fuse, swing). At most 8 tiles |
| `FX_FLAME` | One flame tongue for the Burst ring, 8x8, drawn so that flipping it gives the other three directions |
| `FX_PUFF` | One steam puff, 8x8 |

### 18.7 Balance

- The skills are a reward on top of 2.0.0. No enemy number changes unless the all-moves script wins more than 15% faster than its 1:34; then thresholds or skill damage move first.
- Target: a script that plays every move sets off the Burst in most rounds, the Blast once or twice a match and the Festival no more than about once a match. A script with only jab, kick and jump kick sets off the Burst at least once a match.
- To be measured again and written in 18.11: the all-moves win time and damage taken, the beginner script's result, the time an idle player lasts (the skills cannot help him, so 60.3 s should hold), and how often each skill fires in each script's match.

### 18.8 Room

The home program had 788 bytes free and the game's memory 26 bytes. The gameplay build makes room first, without touching `cfg/`, `tools/` or the runtime (they stay equal to the template):

- The music data (about 3.2 KB) moves to a far bank. Whatever reads it must sit at `$A000` or above, or go through a short routine in the fixed block; the link fails if that ever stops being true.
- Memory comes from packing what is there. The stack size and the linker file do not change without the lead's word.

### 18.9 Limits

Unchanged from 17.8: zero late frames in every run, worst frame at most 28,500 of 29,780 cycles, at most 8 sprites on a line in every recorded frame, the build identical twice over. The frame a skill starts on is the heaviest new frame: its work is spread over the frames that follow (one enemy's damage a frame is fine) rather than done at once.

### 18.10 Runs for 2.1.0

Every run is recorded again (the HUD moved). Added, each with screenshots:

| Run | What it proves |
|---|---|
| `combo-burst` | A chain of 8: the count, the tag and the bar on screen, then the Burst: ring, banner, enemies down, cue `$13` |
| `combo-steam` | A chain of 16: the Blast with its backdrop, cue `$14` |
| `combo-festival` | A chain of 24: the Festival with its sky, the bombs in the air, the last volley, cue `$15`; the chain is back to nothing after it; no late frame anywhere in the skill |
| `combo-reset-hit` | A chain of at least 3, Bao is hit, the count is gone |
| `combo-reset-timeout` | A chain of at least 3, nobody is touched for longer than the window, the count is gone |
| `cheat-endless-combo` | With the switch on, the chain outlives both a hit on Bao and a long wait |

A run that needs a cheat switch to reach its chain says so in its name or its note; the report says which skills were reached in plain play.

### 18.11 As built: where the numbers ended

| | Burst | Blast | Festival |
|---|---|---|---|
| Hits in a row | 8 | 16 | 24 |
| Damage (Wok takes half) | 8 | 14 | 7 a volley, 28 in all |
| Hitstop, in frames | 8 | 12 | 4 a volley, 14 on the last |
| Bao cannot be hurt for | about 40 frames | about 60 | the skill and 10 frames after, about 118 |

- **Window:** 128 frames (2.1 s), up from the 90 this section started with: at 90 no script reached the Festival in plain play. The bar loses a quarter of a tile every 4 frames.
- **Several enemies:** each enemy a blow strikes adds one. A body thrown by a skill adds nothing.
- **A skill's damage** lands on one enemy a frame, over two frames, to keep the frame it starts on inside the time limit.
- **Banner:** English, 50 frames. No hanzi: the rush bank is full, and the banner's tiles must be in every bank the sky band can show.
- **Changed from the plan:** Bao flashes during a skill; during a Burst the victims' own impact sparks are left out so the hit-effect sprites can carry the flames, and the ring flies about 8 frames after the flash on Bao; a skill under way stops when the last enemy of a round falls, so a Festival can be cut short; after the last knockout the count stays on screen until the round's end card.
- **Sprites:** the ring, the puffs and the bombs use the 14 hit-effect sprites. When fighters stand on one line the 8-sprite limit thins the ring.

**Scripted players, 2.0.0 against 2.1.0.** The number in a name is the frames between attacks ("all" uses 5); "v1" has no whirl or weapons, "beg" has no slam either.

| Script | 2.0.0 | 2.1.0 | Damage taken in 2.1.0 | Burst / Blast / Festival in the match |
|---|---|---|---|---|
| all | won 94.1 s | won 86.4 s | 78 | 7 / 2 / 0 |
| all-6 | won 90.1 s | won 91.6 s | 108 | 6 / 1 / 0 |
| all-7 | lost 109.6 s | won 76.6 s | 14 | 6 / 3 / 0 |
| all-8 | lost 88.8 s | won 88.9 s | 37 | 5 / 2 / 0 |
| v1 | won 95.1 s | won 80.7 s | 35 | 5 / 2 / 1 |
| v1-7 | won 99.9 s | won 86.6 s | 101 | 6 / 2 / 2 |
| beg-12 | lost 73.6 s | won 75.5 s | 75 | 7 / 3 / 1 |
| beg-14 | lost 94.0 s | lost 61.0 s | 103 | 5 / 3 / 1 |
| beg-16 | lost 82.1 s | lost 84.0 s | 152 | 6 / 4 / 1 |
| beg-18 | lost 79.8 s | lost 81.1 s | 153 | 7 / 3 / 1 |
| idle | out at 60.3 s | out at 60.3 s | 97 | 0 / 0 / 0 |

- The all-moves win is 8% faster than in 2.0.0, inside the 15% of 18.7, so no enemy number changed.
- The Burst fires about twice a round, more often than the "most rounds" of 18.7; the Blast two to four times a match; the Festival not at all for the all-moves scripts (whirls and weapons knock enemies away and break the chain; their best was 23) and once or twice for punch-and-kick play.
- Three scripts that lost in 2.0.0 now win. If a person finds the game too easy, the window is the first number to shorten.

| Limit | 2.1.0 |
|---|---|
| Gates on PocketCart | 341 of 341 over 22 runs, no late frame, at most 8 sprites on a line |
| Runs in Mesen, Link absent | 22 of 22 |
| Worst frame | 28,195 of 29,780 cycles in the recorded runs (`combo-steam` and `combo-festival`, frame 460); 28,241 in unrecorded script games |
| Home program | 1,813 bytes free (the music's 3.2 KB moved to far bank 1, which has 5,114 free) |
| Fixed block, far bank 0 | 444 and 6,242 bytes free |
| Memory | 14 bytes free below the C stack, 25 in zero page |
| Tiles | 106 KB of 128 KB: steam 4 KB, festival sky and market 16 KB each |
| ROM | 196,624 bytes, sha256 `f573e2e401087c5b1dabb10f1aa28f3ea31937de65294fac20f83ce1c0da7c1d`, identical over three builds |

All three skills were reached in plain scripted play, with no cheat: `combo-burst`, `combo-steam` and `combo-festival` are cut from one game of the v1-7 script. `combo-reset-hit` is plain play (a chain of 11 lost to a hit); `combo-reset-timeout` is scripted (three jabs, then walking away); `cheat-endless-combo` needs its switch. No person has played this version.

### 18.12 Originality

Section 14a still holds. A hit counter that rewards a long chain is common to the genre. This game's own: skills that fire by themselves at fixed counts, their night-market shapes (the lantern, the steamers, the festival), their names, pictures and sounds.

## 19. Version 3.0.0: four stages, a walk to the right and a story, 2026-12-23

lywedo's words after 2.1.0: "美术还是太简单了，细节不够，场景不够华丽，人物往右走要到下一个场景，最好增加点故事情节". So: richer art, a game that moves to the right through different places, and a small story. The fighting of 2.1.0 does not change: moves, whirl, weapons, chain skills, cheats and cues all carry over. Numbers here are where tuning starts; 19.14 will record where they end.

### 19.1 The story

Lantern Festival night. One paper lantern has hung over Bao's bun stall for three generations, and the rule of the street is: no lantern, no stall. Boss Wok wants every stall under his Golden Wok sign, and tonight his crew ran off with the lantern. Bao goes after it, to the right: down the market street, over the rooftops, across the temple-fair bridge, to the gate of the Golden Wok. Each place has a rival who passes the lantern on. Wok loses, admits the buns were better anyway, and the lantern goes back over the stall; the buns are on the house, even for Wok's crew.

| | Name | 中文 | Who |
|---|---|---|---|
| Hero | Bao | 阿包 | The bun cook |
| Stage 1 rival | Chili | 小辣椒 | Grill captain of the market street: hot-headed, rushes in |
| Stage 2 rival | Mochi | 麻薯 | Rooftop acrobat: bouncy, jumps and whirls |
| Stage 3 rival | Noodle | 面条 | Keeper of the bridge: tall, always swings a rolling pin |
| Boss | Wok | 铁锅 | Owner of the Golden Wok (金锅) |

Skewer and Tofu stay as the crew's rank and file. The story is this game's own; no name, plot or character comes from another game.

**Text in the ROM** (small font, capitals, at most 4 lines of 28 to a page). Chinese is in the package text and the README; the ROM has no Chinese font beyond a few hand-drawn characters (19.6).

| Page | Text |
|---|---|
| Intro 1 | `LANTERN FESTIVAL NIGHT.` / `ONE PAPER LANTERN HAS HUNG` / `OVER BAO'S BUN STALL FOR` / `THREE GENERATIONS.` |
| Intro 2 | `BOSS WOK WANTS EVERY STALL` / `UNDER HIS GOLDEN WOK SIGN.` / `TONIGHT HIS CREW RAN OFF` / `WITH THE LANTERN.` |
| Intro 3 | `NO LANTERN, NO STALL.` / `THAT IS THE RULE OF THE` / `STREET. BAO ROLLS UP HIS` / `SLEEVES.` |
| Stage 1 card | `STAGE 1` `MARKET STREET` / `CHILI:` / `FRESH OFF THE GRILL!` |
| After stage 1 | `CHILI:` / `OW, OW! THE LANTERN? MOCHI` / `TOOK IT UP OVER THE ROOFS!` |
| Stage 2 card | `STAGE 2` `THE ROOFTOPS` / `MOCHI:` / `CATCH ME IF YOU CAN,` / `BUN BOY!` |
| After stage 2 | `MOCHI:` / `FINE, FINE! NOODLE HAS IT,` / `DOWN AT THE TEMPLE BRIDGE.` |
| Stage 3 card | `STAGE 3` `TEMPLE BRIDGE` / `NOODLE:` / `NOBODY CROSSES MY BRIDGE.` |
| After stage 3 | `NOODLE:` / `TOO LATE. WOK IS HANGING` / `IT OVER HIS OWN GATE.` |
| Stage 4 card | `STAGE 4` `THE GOLDEN WOK` / `WOK:` / `ONE STREET. ONE SIGN.` / `ONE WOK.` |
| Ending 1 | `WOK:` / `...YOUR BUNS WERE ALWAYS` / `BETTER THAN MINE ANYWAY.` |
| Ending 2 | `THE LANTERN IS BACK OVER` / `BAO'S STALL. TONIGHT THE` / `BUNS ARE ON THE HOUSE,` / `EVEN FOR WOK'S CREW.` then `THE END` |

### 19.2 Four stages

| Stage | Place | Look | Enemies (start of tuning) |
|---|---|---|---|
| 1 | Market Street 夜市 | Street level between two rows of stalls: awnings, steamers and grills throwing steam, strings of lanterns overhead, a crowd of shoppers, wet paving that picks up the neon. Magenta and warm orange | Part 1: 2. Part 2: 2, then Chili |
| 2 | The Rooftops 屋顶 | The rooftop of 2.0.0, redrawn richer: water tanks, aerials, washing lines, billboards, a skyline dense with lit windows, the moon. Deep blue and purple | Part 1: 3. Part 2: 2, then Mochi |
| 3 | Temple Bridge 庙会 | A bridge over a canal at the temple fair: floating lanterns on the water, a temple gate, a drum tower, a dragon dance in the crowd, fireworks. Red, gold and teal | Part 1: 3. Part 2: 2, then Noodle |
| 4 | The Golden Wok 金锅 | The courtyard before Wok's restaurant: a huge gate with the stolen lantern hung on it, red pillars, a giant wok sign, kitchen fires, banners. Fire red, gold and jade | Part 1: 2. Part 2: Wok and his helpers, as round 3 has them today |

Two enemies at a time, as now. A rival is an existing body with a head, colours and name of his own, more health than a thug, and one habit: Chili rush-punches more, Mochi jumps and whirls more, Noodle always carries a rolling pin and picks it up again. Bao's health comes back in full at the start of a stage and in part at the start of a part.

### 19.3 Walking to the right

- A stage has two parts. When the last enemy of part 1 falls, crates left on the floor break, a `GO` arrow blinks at the right edge and a chime plays.
- **Travel.** While the arrow is up, walking right past the middle of the screen moves the world, not Bao: every band scrolls by its own weight, so the whole stage slides past in depth, the floor fastest and the skyline slowest. Running makes it faster; standing still stops it. After `GFX_TRAVEL` pixels of floor the world stops, the arrow goes, and part 2's enemies walk in. Nothing else is on the floor during travel.
- **Stage clear.** When the rival falls: the knockout as today, then `STAGE CLEAR!` on the banner, Bao's pose, the jingle, cue `$08` and event `$11`. Then the arrow again; Bao walks off the right edge, the picture fades, and the story cards come (19.4).
- **Checkpoints.** A knockout of Bao gives `TRY AGAIN?` as now; Start begins the stage he fell in again, from its part 1, with full health and no cards. The results screen shows the time of the whole run.
- The cheat `boss-now` now starts a new game at stage 4.

### 19.4 Story cards

A card is a full screen: a picture in the upper part, up to four lines of text below, typed out quickly, and `A:NEXT  START:SKIP` at the bottom. A or B shows the whole page at once, then goes to the next page; Start leaves the whole sequence; a page left alone goes on by itself after 8 seconds, so nobody is ever stuck.

| When | Cards |
|---|---|
| Start on the title | Intro 1, 2, 3, then the stage 1 card |
| After stages 1, 2, 3 | The beaten rival's page, then the next stage's card with the next rival's portrait and line |
| After Wok falls | Ending 1, ending 2 with `THE END`, then the results screen |
| Try again | No cards |

The title music plays over the intro; the fight and boss music are as now unless a new tune is added.

### 19.5 Art direction: busy and alive at a glance

The complaint to answer is "too simple, not enough detail, not gorgeous". A screenshot of any stage must look crowded with things to look at before anyone moves. Rules for every scene:

- **No empty bands.** Above the floor, every 32 by 32 pixels holds at least one thing with a shape of its own. The night sky is graded in steps or dither with stars, cloud, moon or fireworks; no flat fill larger than 24 by 16 pixels anywhere but the HUD.
- **Layers.** At least four distinct depths above the floor (far skyline or hills, mid buildings or stalls, near signs and lanterns, crowd or railing), each moving at its own speed, plus the floor.
- **Things, not patterns.** Stalls have awnings, counters, food and a cook; signs differ in shape, size and script; lantern strings sag between poles; windows are lit in irregular patterns; the crowd has different heads, hats and things in hand.
- **Light.** Lanterns and signs have a glow around them and throw pools of light or reflections onto the floor; shadows under awnings; rim light on roof edges.
- **Life.** Every band above the floor has something that moves by tile frames or a palette cycle: steam, swaying lanterns, flickering neon, a bobbing crowd, water, flames, fireworks.
- **The floor** is a surface, not a grid: paving, planks or tiles with wear, puddles, painted marks, light pools, and it still reads as running into the distance.
- **Colour.** Each stage has its own palette set and is told from the others at thumbnail size.
- **Fighters stay readable.** The floor behind the fighters stays darker and calmer than the bands above.

Characters: the rivals' heads and colours, a walk for Bao that holds up while he is on screen walking for seconds at a time, and whatever polish the tile room allows.

### 19.6 Scene contract (art and code)

- **Scenes** are numbered in play order: 0 street, 1 roofs, 2 bridge, 3 gate. Each is two packed screens (a picture 512 pixels wide), its tile banks, and one **scene block**: the tables one scene needs, in one fixed layout (bands, background palettes, sprite palettes, the steam and festival palettes, palette cycles, banner restore, floor pattern, floor box, and the bank numbers and frame counts of its rush, steam and festival backdrops). `gfx_bg.h` gives the layout as constants; `gfx_scenes[4]` says where each block and its screens are (far bank, address). The code copies the current scene's block into memory when a stage loads, and everything reads it there under the names used today.
- **Bands.** Nine, as today. The floor starts at line 120 in every scene, its strips at the same lines, and crates use the same rows. Lines and weights above the floor are the scene's own. HUD rows 0 to 4 stay empty; the banner rows, the separator rows and the seam rules of 17.1 hold in every scene, and `bg-check.mjs` checks each.
- **Travel.** `GFX_TRAVEL` (256) is the floor distance of one travel. Floor strips have weights and pattern periods chosen together, so that at any moment all strips have moved by the same share of their own period (the floor's lines stay joined while it slides) and after a whole travel each strip has moved by a whole number of periods: the code then puts the floor back to its resting scroll and nobody sees it. Bands above the floor do not snap back; they keep what a travel added. Their pictures hold enough width for the resting view, one travel and the camera's 24 pixels each way with no wrap.
- **Skill backdrops.** Rush, steam and festival work in every scene, made for each scene by the generator; a scene may have fewer frames than the rooftop has today.
- **Palette 0** is shared by the HUD and the first sky row: its third colour stays white (`30`) for text, and its first two stay readable as an empty and a full health bar.
- **Cards.** `gfx_cards[]`: for each card picture its packed screen (far), tile banks and palettes, plus the screen position of the text box. Pictures: intro 1 to 3, four stage cards (place vignette, the rival's portrait, the stage's name; the two hand-drawn Chinese characters of the place if they come out legible), ending 1 and 2.
- **Sprites.** Heads and colours for Chili, Mochi and Noodle; `gfx_spr_slots` and the sprite palettes become per stage (title and four stages); `FX_GO`, a 16 by 16 arrow; the walk.
- **Tile room.** The cartridge's tile ROM grows from 128 KB to 256 KB (the template pads to a power of two); the ROM file becomes 327,696 bytes, the largest PocketCart's test tool accepts.

### 19.7 Engine: more memory and far data

2.1.0 ended with 14 bytes of memory and 1.8 KB of program free. The `nes-mmc3` template gains, for every game that uses it:

- **Work RAM** at `$6000` to `$7FFF` (8 KB, no battery), switched on at reset. A segment for plain variables there, and one for tables that are stored in a far bank and copied there before `main` runs, so a table can leave the 32 KB home program by changing its segment line.
- **`pc_far_copy`**: copy bytes from a far bank into memory, for data that is wanted only some of the time (a scene block, a page of text).
- The ROM still plays in any emulator. A real cartridge would need a board with work RAM; the game has never been on one.

### 19.8 Balance and length

- A full run by a scripted player that uses every move: 3 to 4 minutes on the clock, cards skipped. Each stage under a minute and a half.
- A scripted beginner (jab, kick, jump kick only) gets through stage 1 and, with the checkpoints, can finish the game in a few tries. An idle player still loses in stage 1.
- Chain skills stay as 2.1.0 has them. They must still go off in plain play and must not empty a part by themselves: measured again per stage.
- To be written in 19.14: time per stage and for the run, damage taken, skills per stage, for each script.

### 19.9 Package

Version 3.0.0. The description and controls in English and Chinese tell the story in two lines and say that the game runs to the right through four stages. A new cover with the lantern and the road to the Golden Wok. The five cheats and the cues keep their codes; `boss-now` is "start at stage 4". No new cheat unless one falls out naturally.

### 19.10 Limits

Unchanged: zero late frames in every run, worst frame at most 28,500 of 29,780 cycles, at most 8 sprites on a line, the build identical twice over, `cfg/`, `tools/` and the runtime equal to the template. A stage loads with the picture off, in well under a second.

### 19.11 Runs for 3.0.0

Every run is recorded again. Kept in meaning: `boot`, `title`, `moves`, `camera`, `lose`, `pause`, `soak`, `bun`, `whirl`, `weapon`, `enemy-weapons`, the six chain runs, the five cheat runs. New or changed, each with screenshots:

| Run | What it proves |
|---|---|
| `intro` | The three intro pages and the stage 1 card, page by page; a second pass skipped with Start |
| `stage-1` to `stage-4` | Each stage from its card to its clear: part 1, the arrow, the world mid-travel and at rest, the rival or Wok, `STAGE CLEAR!`, the walk off |
| `between` | A beaten rival's page and the next stage's card |
| `win` | The whole game without cheats: every stage, the ending pages, the results |
| `checkpoint` | Bao falls in stage 2; Start begins stage 2 again |
| `cheat-boss-now` | A new game starts at stage 4 |

### 19.12 Who owns what

| Owner | Files |
|---|---|
| Engine | In the game maker: the `nes-mmc3` template, its docs, checks and self-tests. In the game: `src/story.c`, `src/story.h` and what they need (cards and text), built in a scratch copy |
| Scene art (lead) | `art/make-bg.mjs`, `bg-lib.mjs`, `bg-check.mjs`, the scene framework, the rooftop scene, `src/gfx_bg.*`, integration of the other scenes |
| Scene artists | One module each: `art/scene-street.mjs`, `art/scene-bridge.mjs`, `art/scene-gate.mjs`, `art/cards.mjs` |
| Sprite art | `art/make-spr.mjs` and the sprite modules, `assets/chr/spr-*.png`, `src/gfx_spr.*` |
| Gameplay | Everything else in `src/`, `test/gates.json`, `test/out/` |
| Lead | `SPEC.md`, `game.json`, `README.md`, `PROVENANCE.md`, `PLAYTEST.md`, the cover's brief, release |

### 19.13 Originality

Section 14a still holds. Common to the genre: stages that scroll to the right, a `GO` prompt, a rival at the end of each, cards between stages. This game's own: the story of the lantern, the four places, the rivals and their names, every picture and line of text.

### 19.14 As built

The ROM is 327,696 bytes (64 KB of program, 256 KB of tiles), sha256 `5158f613b225ab67ee170e7b1b2a769c0f38fdfce67b010eacec901570b118a4`, the same from two builds out of an empty folder.

| What | As built |
|---|---|
| Gates on PocketCart | 523 of 523 in 31 runs, 230 screenshots, 100,855 frames, no late frame, never more than 8 sprites on a line |
| Runs in Mesen, Link absent | 31 of 31 |
| Busiest frame | 27,823 cycles in the gate runs (`stage-3`); 28,181 in any scripted game while tuning; limit 28,500 |
| Program free | 3,934 bytes at home, 377 in its fixed part; the four far banks 1,001, 3,878, 4,280 and 2,475 |
| Memory free | 190 bytes of variables, 26 of zero page, 1,282 of work RAM |
| Tiles | 249 KB of 256 KB: street 44, rooftop 44, bridge 40, gate 44, cards 32, title and common 38, sprites 7 |
| Shared background bank | 125 of 128 tiles |

**Stages.** `STAGES 4`, `LEGS 8`, `GFX_TRAVEL 256`, the arrow at x 222, y 128.

| Fight | Enemies, in order | Wait before a blow | Between turns | Goes for a weapon | Steps out of a whirl | Weapons |
|---|---|---|---|---|---|---|
| 1-1 | Skewer, Skewer | 24 | 70 | 16% | 0% | A pin on the floor |
| 1-2 | Skewer, Skewer, Chili | 22 | 60 | 20% | 0% | A crate drops a pan |
| 2-1 | Tofu, Skewer, Tofu | 19 | 44 | 31% | 20% | A pan on the floor; a crate drops a pin |
| 2-2 | Skewer, Tofu, Mochi | 18 | 36 | 40% | 25% | A crate drops a pan |
| 3-1 | Skewer, Tofu, Skewer | 16 | 28 | 45% | 31% | A pin on the floor |
| 3-2 | Tofu, Skewer, Noodle | 14 | 22 | 50% | 35% | A crate drops a pin; Noodle brings his own |
| 4-1 | Tofu, Skewer | 14 | 22 | 55% | 39% | A pin and a pan on the floor |
| 4-2 | Wok, then Skewer, Tofu, Tofu one at a time | 12 | 18 | 60% | 45% | A crate drops a pan |

Health: Bao 96, Skewer 58, Tofu 46, Chili 84, Mochi 80, Noodle 96, Wok 180. Bao is filled up at each stage and gets 32 back at a stage's second fight. Every fight has two crates, on rows 18 to 25 only, clear of the foreground: one holds the bun, the other the weapon in the table; in a stage's second fight they drop in from above.

**Balance**, on the clock, cards skipped:

| Script | Time | Falls | Notes |
|---|---|---|---|
| The recorded `win` run | 3:23: stages 0:37, 0:53, 1:00, 0:54 | 0 | 146 damage taken (12, 63, 37, 34); best chain 24; Bursts 2, 2, 2, 3; Blasts 2, 0, 1, 0; no Festival |
| Every move, other seeds | 3:23 to 4:44 | 0 to 1 | The fall is in stage 4 |
| Punch and kick | 3:10, 3:20 | 0 | |
| Beginner: jab, kick, jump kick | 3:09, 3:11, 3:29 | 0 | |
| Idle | knocked out at 1:10, stage 1 | | |

Across the full runs a stage saw 2 to 5 Bursts, 0 to 3 Blasts and 0 or 1 Festival, and no skill emptied a fight by itself (read from logs; no gate).

**Where the build differs from the sections above.**

- 19.8 wanted a beginner who needs a few tries. The scripted beginner wins without falling, so the game is easier than planned. No person has played it; the numbers were left for a playtest to judge.
- 19.11 gained two runs: `story-cards` (every card between stages and the ending, with a cheat to get there quickly) and `skills-every-stage` (the Blast and the Festival in stages 2 to 4).
- 19.4: a stage card types only the rival's line; the stage number, its name and the place's two characters are in the picture. The ending is two pages and `THE END` is in the second picture. The card pictures also carry `GOLDEN WOK`, `OUCH!`, `OOPS!` and `TOO LATE!`.
- 19.6: a rival's card and his beaten card share their tiles, so the cards take 32 KB and not 28. The street and the bridge use three tile banks above the floor, the rooftop and the gate two. The scene block is 714 bytes. Bands have 4 animation frames (the gate's sky 8, the bridge's deck 2) and the skill backdrops up to 4. The names the rooftop's tables had in 2.x are gone from the generator.
- 19.3: `GO!` also shows on the banner. A beaten enemy lying on the floor disappears about a second after the arrow is due, so nothing is on the floor during the walk. After stage 4 there is no walk: the ending follows `YOU WIN!`.
- 19.5: "at least four depths above the floor" became three bands above the floor plus a foreground strip in front of the fighters, in the floor's last strip. The flat-fill rule is kept by `bg-check.mjs` for the bands; the HUD, the banner rows and the separator lines are exempt.
- 19.7: the template also gained a "count up" token in packed screens and a packer that picks the shortest encoding (38% smaller on these screens). Screens load faster with it, so every recorded run was recorded again. `story.c` runs from work RAM.
- On the busiest frames the scene's own animation and some HUD updates wait up to three frames, and a crate's break waits for the hits in progress, to keep the frame under the limit.
- Sound: one new effect, the arrow's chime (`SFX_GO`); no new song.
- No new cheat. `boss-now` starts at stage 4's card.

**Not done.** Fighters are not drawn smaller in the distance. The rivals share the common body. The game's own text is English only. The cards' fireworks and steam do not move. Checkpoints are per stage, not per fight.

## 20. Version 3.1.0: a new street and things that turn, 2026-12-25

One rule for this version: the fights of 3.0.0 stay as they are, down to the frame. Everything here is something to look at. The story, stages, enemies, weapons, skills, cheats, vibration cues, music and package format did not change.

### 20.1 What is new

| Where | What |
|---|---|
| Title | A paper lantern with a fist on it, 64 pixels wide and 96 tall with its tassel, turns and swings in front of the skyline. A or B punches it: a hit sound, a fast spin, a wide swing |
| Stage 1 | A new Market Street: one tall wall of stalls that runs across two bands, roofs with washing and signs, wet blue paving with puddles, new steam and festival pictures |
| All stages | Scenery that turns: a lantern in each; a rooster vane on the rooftop, an umbrella in the canal, a gong at the gate, a pile of plates in the street |
| Walks | A post passes close in front: a red street lamp, a neon 串 sign, a stone lantern, an iron torch with a blue gas flame. A second one follows 336 pixels behind |
| `STAGE CLEAR!` | A lantern comes down under the words, turns and swings: a chili, Mochi's face, a bowl of noodles, the stolen lantern. The last one stays through `YOU WIN!` |
| Weapons | Pan and pin spin flat when thrown or dropped, in 8 real views |
| Banner | The words of a skill or a knockout stand in the middle of the screen in every stage. Behind speed lines or steam all bands share one scroll; it is now that of the band which holds the words (`RUSH_LEAD = 1` in `scene.s`), and no longer that of the band below, which moves further |
| Crate | Redrawn as a box with a lit top, a cross of boards and a dark side |

### 20.2 How a thing turns

- Each object is a solid described in code. The art scripts draw it from every side it will show, in the console's four tones, and save the views as tiles. The game only picks a view.
- **Title lantern:** 24 views for half a turn. The far side carries the same fist, so half a turn is one loop. Each row of sprites hangs a little further along the swing than the row above. It uses the whole sprite list; nothing else on the title is a sprite.
- **Posts:** 4 views of a head, 3 of them mirrored for the other side, chosen by the distance from the middle of the screen. The post moves 2 5/8 pixels for each pixel of floor and leans with that distance. Its colours take the sprite palette of the fighters who have left.
- **Lanterns under the words:** 12 views, drawn after everything else, so they get only the sprites the fighters leave over.
- **Scenery:** 4 views in the band's own animation frames, 10 to 15 tiles an object, no sprites and no time.
- The posts, the title and the clear lanterns have tile banks of their own, switched in when no fight needs that slot.

### 20.3 As built

The ROM is 327,696 bytes, sha256 `90707e0138eb7ad9f94037a137f62840f6d84dbd60a562c623c680629b162e01`.

| What | As built |
|---|---|
| Gates on PocketCart | 529 of 529 in 31 runs, 230 screenshots, 100,855 frames, no late frame, never more than 8 sprites on a line |
| Runs in Mesen, Link absent | 31 of 31 |
| Busiest frame | 28,086 cycles in a fight (`stage-3`); limit 28,500 |
| Program free | 1,337 bytes at home, 379 in its fixed part; the four far banks 776, 2,246, 1,256 and 2,391 |
| Memory free | 190 bytes of variables, 26 of zero page, 1,021 of work RAM |
| Tiles | 251 KB of 256 KB: street 44, rooftop 44, bridge 40, gate 44, cards 32, title and common 24, sprites 23 (fights 7, title lantern 8, posts 4, clear lanterns 4) |

Busiest frame of each state, in cycles, over all 31 runs:

| State | 3.1.0 |
|---|---|
| Title | 18,670 |
| Story card | 17,935 |
| Fight | 28,086 |
| Fight won, before the arrow | 24,331 |
| Arrow, standing | 21,066 |
| Walk with a post | 26,900 |
| `STAGE CLEAR!` | 24,561 |
| `YOU WIN!` | 15,387 |
| Walking off the screen | 16,931 |
| Bao is down | 19,778 |
| `TRY AGAIN?` | 17,779 |
| Pause | 19,900 |
| Results | 9,871 |

**The fights are the same.** Every run recorded for 3.0.0 passes with its events, cues and results. The released 3.0.0 was also compared with this version after every frame of all 31 runs, over positions, heights, health, moves, weapons, the chain, the random numbers and the clock. 24 runs are equal throughout. In 7 runs one blank frame differs, while a stage loads: the new version is a step further with setting up the enemies. The frame after it is equal again.

**No torn lines.** A script looked at 419 frames of the four walks for a line that does not fit its neighbours and found none. It does find tears planted for it, but not inside a line of one plain colour.

**Six new gates**, none changed. Each watches one small square for a while and counts different pictures: the title's lantern (at least 40), the lantern of stage 1's `STAGE CLEAR!` (20), and the big lantern in the scenery of stages 1 to 4 (10, 12, 10, 13).

### 20.4 Choices and limits

- The lantern turns below `STAGE CLEAR!` and not above it: the space above belongs to the health bars.
- Bao himself is not on the title as a solid figure. The lantern uses all the sprites, and his portrait is there already.
- The torch at the gate is iron grey. Brown was lost against the red and gold sign, and blue looked like a beam of light.
- The first post was too slow: a walk took 29,482 cycles, over the limit. Its rows are now written out one after another.
- Two body tiles of the fighters changed by one pixel each, so that they can be shared. That made room for the spinning weapons.
- The poles are flat sticks with one light edge. The plates and the gong cannot be hit.
- `art/scene-street.mjs` and `assets/chr/bg-street-shoppers.png` belonged to the old street and are gone.
- No new song and no new cheat. No person has played this version.

Section 14a still holds. Objects drawn from many sides beforehand are a common technique for this kind of console. The lantern with the fist, the posts, the four pictures on the lanterns and the street with its stalls were drawn for this game.

## 21. Version 3.2.0: live solids, 2026-12-26

The same rule as for 3.1.0: the fights stay as they are, down to the frame. PocketCart's cartridge has a chip that draws a solid as tiles while the game runs. Where it is present, much of what turns is now such a solid. Where it is not, the game shows the pictures of 3.1.0.

### 21.1 What is new, on PocketCart

| Where | What |
|---|---|
| Title | A larger great lantern: gold fists on both sides, caps, ring and tassel; three sky lanterns that rise over the crowd. A or B: a fist flies in and crumbles, the lantern spins, leans and glows |
| Market Street | The bun over the market sign, the lamp over the poster, a carousel lantern whose paper shows a shadow play |
| The Rooftops | The rooster on its vane |
| Temple Bridge | The dragon's head, which looks about and snaps its jaw; the umbrella in the canal |
| The Golden Wok | The wok on the sign with its fire, two lions, the stolen lantern in the gate |
| Every fight | Pan and pin in a hand, in the air and on the floor; crates in the air, and their dust; the wave of the Lantern Slam; the bombs of the Lantern Festival |
| Every walk | The heads of the posts |
| `STAGE CLEAR!` | The four lanterns, in six colours |
| Story cards | One object beside each portrait, knocked over on the cards of the beaten; sky lanterns on the first and the last card |

In every emulator, 3.1.0's crate, lantern and festival pictures are unchanged. Some background tiles moved to new numbers to make room.

### 21.2 How it works

- **38 solids** are described in code, in the same way as the pictures of 3.1.0, and the build turns them into 127 KB of data behind the cartridge. An ordinary emulator ignores what follows the tiles.
- **27 of the chip's 32 channels** are used. A channel is a set of tiles in one tile bank. The game writes shape, pose, three angles, size and light; the chip fills the tiles and gives back a list of sprites, a row at a time, each row starting at its leftmost filled pixel.
- **Scenery** is drawn into background tiles: a stage load writes the numbers of those cells into the screen, and nothing else about the scene changes. One landmark a frame gets a new angle, and every angle follows from the same slow beat, so the same few pictures come round again.
- **Large solids** take a new angle at most every second frame, and two of them take turns. The title's lantern shows the same fold of paper every 16 steps without its fists, so a few pictures serve for the whole turn; the fists are a second layer.
- **The logic never reads a solid.** Hits, speeds and random numbers come from the same code and tables as before.
- **Sprites on a line.** The order of 3.1.0 stays: bodies, held weapons, hit effects, limbs, loose weapons, shadows, low effects. A live weapon needs up to 5 sprites where a flat one has 2 or 3. The game remembers where the last sprite of a frame found its line full. A weapon near that line is drawn upright or level for the next 24 frames, no wider than the flat one, and beside its holder's head and not behind it.
- **When a group of sprites is full**, a live crate, wave or bomb may borrow slots from the next group. On a walk it may not, for there is no time.

### 21.3 As built

The ROM is 457,793 bytes, sha256 `fb43dd7425529b7c1387bb7612c370b82457d60c74fde8d32d824f10e3529197`.

| What | As built |
|---|---|
| Gates on PocketCart | 565 of 565 in 31 runs, 230 screenshots, 100,855 frames, no late frame, never more than 8 sprites on a line |
| Runs in Mesen, Link and chip absent | 31 of 31 |
| Busiest frame | 28,411 cycles in a fight (`story-cards`, frame 3,738); limit 28,500 |
| Program free | 5 bytes at home, 6 in its fixed part; the four far banks 122, 456, 1,256 and 954 |
| Memory free | 190 bytes of variables, 24 of zero page, 723 of work RAM |
| Tiles | 255 KB of 256 KB: street 44, rooftop 44, bridge 40, gate 44, cards 32, title and common 28, sprites 23 |
| Solids | 127 KB behind the tiles |

Busiest frame of each state, in cycles, over all 31 runs. Both versions were measured with the same tool, PocketCart's own core run frame by frame, 3.2.0 with the chip:

| State | 3.1.0 | 3.2.0 |
|---|---|---|
| Title | 18,680 | 21,226 |
| Story card | 17,935 | 18,785 |
| Fight | 28,093 | 28,411 |
| Walk with a post | 26,898 | 27,347 |
| `STAGE CLEAR!` | 24,578 | 25,763 |
| `YOU WIN!` | 15,407 | 17,488 |
| Walking off the screen | 16,931 | 17,206 |
| Bao is down | 19,776 | 19,951 |
| `TRY AGAIN?` | 17,775 | 21,632 |
| Pause | 18,116 | 19,726 |
| Results | 13,758 | 17,674 |

**The fights are the same.** Every run recorded for 3.0.0 passes with its events, cues and results. With the chip, 3.1.0 was also compared with this version after every frame of all 31 runs, over positions, speeds, health, moves, weapons, effects, the combo and the random numbers. They are equal but for 36 blank frames, one each time a stage loads, where the new version stands at another step of the loading. Without the chip a comparison of the same list, less the speeds and the random numbers, found 6 such frames.

**Five new gates**, and two changed. Each watches one small square and counts different pictures. New: the skewer on the card of stage 1 (at least 40), the rooster of stage 2 (9), the dragon of stage 3 (15), a lion of stage 4 (17), and a pan that tumbles out of its crate (12; the flat one shows 7). The title's lantern now has to show 66 and the lantern of Market Street 18, more than the flat pictures can.

### 21.4 Choices and limits

- The fighters stay drawings. At 24 by 40 pixels a drawn pose says more than a figure that turns.
- Tried and kept flat: the bun, splinters, the flash and ring of a burst, a crate that stands (it is part of the background), the big round lanterns, the lamp and the water tank on the roofs, the dish, the boat, the lotus, the gong and the plates. They read as well flat, or better.
- In stages 2 to 4, with three people in a fight, a line is full so often that a weapon is thin for about three frames in four.
- Dust from a broken crate gets only the sprites that are left over. A festival or a slam can still lose a spark for a frame.
- Without the chip, one thing looks different from 3.1.0: the speed lines on the bridge and at the gate stand in other cells of a few rows, because the tiles they use have new numbers. Same lines, same speed. 1,419 of the 100,855 frames of the runs are such frames.
- The gold cap at the foot of the title's lantern touches the wrist of the fist when the fist faces front.
- No new song and no new cheat. No person has played this version.
