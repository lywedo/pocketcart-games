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
