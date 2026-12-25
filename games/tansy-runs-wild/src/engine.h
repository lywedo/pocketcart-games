/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The contract between the modules (SPEC.md 12.2). */
/* data/make-data.mjs copies every "#define NAME number" below into engine.inc for assembly. "P": play.mjs reads it. */

#ifndef ENGINE_H
#define ENGINE_H

#ifndef __CC65__
#define __fastcall__
#endif

/* ---- One frame, in this order ---- */
void hero_step(void);
void shots_step(void);
void things_step(void);
void foes_think(void);
void foes_move(void);
void special_step(void);
void boss_step(void);
void hits_step(void);
void plants_step(void);
void scroll_step(void);
void draw_all(void);
void hud_step(void);
/* then pc_frame(); snd_update(); */

/* ---- Sizes ---- */
#define FOES     6              /* 5 and one for a boss part */
#define SHOTS    6
#define FSHOTS   5
#define PLANTS   4
#define PICKUPS  2

/* ---- Seeds, as numbered in data/seeds.txt ---- */
#define SEED_MILLET    0
#define SEED_MUSTARD   1
#define SEED_GOURD     2
#define SEED_DANDELION 3
#define SEEDS          4

/* ---- Tansy. World x is 16 bits, 8.8 speeds. Written by hero.c ---- */
#define HS_STAND 0
#define HS_RUN   1
#define HS_AIR   2
#define HS_DUCK  3
#define HS_HURT  4
#define HS_DOWN  5
#define HS_CHEER 6

#define AIM_FWD  0
#define AIM_UP   1
#define AIM_DIAG 2
#define AIM_DOWN 3

#define hero_w 5                /* half the hit box */

extern unsigned int  hero_x;    /* P  pixels */
extern unsigned char hero_xs, hero_y, hero_ys;      /* hero_y P: the line under her feet; xs, ys: 1/256 pixels */
extern int           hero_vx, hero_vy;
extern unsigned char hero_st;   /* P  HS_ */
extern unsigned char hero_face, hero_aim;           /* 0 right, 1 left; AIM_ */
extern unsigned char hero_air, hero_on_plant, hero_on_band;     /* P  on_plant: slot + 1, or 0 */
extern unsigned char hero_safe; /* frames of safety left */
extern unsigned char hero_hidden;                   /* set by special2.c at a sheet; draw.s draws her behind the picture */
extern unsigned char hero_pic, hero_arm;            /* PIC_ numbers for draw.s */
extern unsigned char hearts, tries, seed, tin, tin_n;           /* hearts, tries P; seed: in use; tin: 0 or its seed */

/* ---- Flow, all P ---- */
#define SC_TITLE  1
#define SC_CARD   2
#define SC_PLAY   3
#define SC_ARENA  4
#define SC_RESULT 5
#define SC_OVER   6
#define SC_END    7

#define GATE_START 0            /* 1 and 2 are the checkpoints */
#define GATE_BOSS  3

#define BS_OFF    0
#define BS_WARN   1
#define BS_MOVE   2
#define BS_ATTACK 3
#define BS_REST   4
#define BS_SLACK  5             /* the kite's rope is slack */
#define BS_BUCK   6
#define BS_GUARD  7             /* the Baron knocks seeds back */
#define BS_TIRED  8
#define BS_THROWN 9
#define BS_DOWN   10

extern unsigned char screen_id;                     /* SC_ */
extern unsigned char stage_no, gate_no, boss_st, boss_hp;       /* GATE_, BS_ */
extern unsigned int  boss_x, cam_x;                 /* world x of the boss's left edge; camera */
extern unsigned char boss_w;

/* ---- Map. Columns count from the left of the stage; row 0 is r1, row 7 is r8 ---- */
#define ROW_FIRST 6             /* row = (line >> 4) - ROW_FIRST, for lines 96 to 223 */
#define ROW_COUNT 8

/* Property byte */
#define BP_PALETTE 0x03
#define BP_KIND    0x1c
#define BK_AIR     0x00
#define BK_SOLID   0x04
#define BK_ONEWAY  0x08
#define BK_HURT    0x0c
#define BK_WATER   0x10
#define BK_BED     0x14
#define BK_PLANT   0x18
#define BK_SPECIAL 0x1c
#define BP_SOFT    0x20
#define BP_BREAK   0x80
#define BP_SUB     0xe0         /* the sub-kind, only when the kind is BK_SPECIAL */
#define SUB_LINE   0x00
#define SUB_SHEET  0x20
#define SUB_CRACK  0x40
#define SUB_CHECK  0x60
#define SUB_GATE   0x80
#define SUB_SAG    0xa0         /* a washing line that hangs 4 pixels lower */

/* Block numbers that are the same in every stage and arena */
#define BL_AIR      0
#define BL_LEAF_L   1           /* wall on the left: opening, then open, then drooping */
#define BL_LEAF_R   4
#define BL_BUD      7
#define BL_GOURD_L  10          /* the gourd leaf's extra half */
#define BL_GOURD_R  11
#define BL_BED      12
#define BL_BLOOM    13
#define BL_CHECK    14
#define BL_CHECK_ON 15
#define BL_STAGE    16
#define BLOCKS      96
#define GROW_OPENING 0
#define GROW_OPEN    1
#define GROW_DROOP   2

/* What hero_probe() returns */
#define PR_FEET_SOLID  0x01
#define PR_FEET_ONEWAY 0x02
#define PR_HEAD        0x04
#define PR_FRONT       0x08
#define PR_HURT        0x10
#define PR_WATER       0x20

unsigned char __fastcall__ map_prop(unsigned int x, unsigned char y);   /* property byte; air outside the map */
unsigned char hero_probe(void);                     /* also fills probe_col, probe_row, probe_prop */
extern unsigned char probe_col, probe_row, probe_prop;
extern unsigned char probe_top;                     /* the line of the ground it found */
extern unsigned char hero_ride;                     /* the kite she stands on, slot + 1, or 0 */
void __fastcall__ map_set(unsigned char col, unsigned char row, unsigned char block);   /* the only way to change a block */
extern unsigned char wall_hint;                     /* set by hero.c: draws the bud mark on the wall */

/* ---- Shots. Owner: shots.s ---- */
#define FSH_HAT     1           /* fshot_kind */
#define FSH_DROP    2
#define FSH_PEG     3
#define FSH_FLAG    4
#define FSH_KNOCKED 5

#define FDIR_RIGHT  0           /* foe_shoot's dir */
#define FDIR_LEFT   1
#define FDIR_DOWN   2

#define LAND_WALL_L 0           /* the wall is on the left of the open block */
#define LAND_WALL_R 1
#define LAND_GROUND 2
#define LAND_BED    3
#define LAND_BAND   4
#define LAND_BREAK  5           /* a block with BP_BREAK; col and row are the block's own */

extern unsigned char shot_on[SHOTS], shot_kind[SHOTS], shot_y[SHOTS], shot_was[SHOTS], shot_t[SHOTS];
extern unsigned int  shot_x[SHOTS];
extern signed char   shot_vx[SHOTS], shot_vy[SHOTS];            /* 1/16 pixel */
extern unsigned char fshot_on[FSHOTS], fshot_kind[FSHOTS], fshot_y[FSHOTS], fshot_t[FSHOTS];
extern unsigned int  fshot_x[FSHOTS];
extern signed char   fshot_vx[FSHOTS], fshot_vy[FSHOTS];
extern signed char   shot_push;                     /* 1/16, added to every shot's x speed: wind. special.c writes it */
extern unsigned char shot_landed;                   /* the slot of the seed that seed_landed() is told about */
unsigned char __fastcall__ shot_fire(unsigned char seed, unsigned char aim);            /* 0 when none is free */
unsigned char __fastcall__ foe_shoot(unsigned char slot, unsigned char kind, unsigned char dir);
/* shots.s calls these; they are in plants.c and foes.c */
void __fastcall__ seed_landed(unsigned char col, unsigned char row, unsigned char side);
void __fastcall__ fshot_on_plant(unsigned char shot, unsigned char plant);

/* ---- Enemies. Position and speed: foemove.s. State, timer, picture: foes.c ---- */
void __fastcall__ foe_turn(unsigned char slot);     /* the other way round: face and speed */
#define FOE_NONE     0          /* foe_kind, and the order of data/foes.txt */
#define FOE_SNIPS    1
#define FOE_NIBS     2
#define FOE_ROLLY    3
#define FOE_WHIRR    4
#define FOE_MAGPIE   5
#define FOE_TOM      6
#define FOE_HUFF     7
#define FOE_DRENCHER 8
#define FOE_EDGER    9
#define FOE_CLIP     10
#define FOE_KITE     11         /* the moving platform */
#define FOE_KINDS    12

#define FS_WALK   0             /* foe_st, shared by every kind */
#define FS_WAIT   1
#define FS_WARN   2
#define FS_SHOOT  3
#define FS_THROWN 4
#define FS_HELD   5             /* cutting, eating, asleep, stuck or caught */

#define FF_EDGES  0x01          /* foe_flags: turns at edges */
#define FF_FALLS  0x02
#define FF_HABIT  0x1c          /* what it does with a plant: one of FH_ */
#define FF_ARMOUR 0x20          /* in front */
#define FF_SAFE   0x40          /* safe to touch */
#define FF_FLIES  0x80
#define FF_RIDE   0xc0          /* safe and flying together: Tansy can stand on it */
#define FH_CUTS     0x04
#define FH_EATS     0x08
#define FH_FLATTENS 0x0c
#define FH_PERCHES  0x10
#define FH_WATERS   0x14

#define BUMP_WALL  0x01
#define BUMP_EDGE  0x02
#define BUMP_LAND  0x04
#define BUMP_PLANT 0x08

extern unsigned char foe_kind[FOES], foe_st[FOES], foe_t[FOES], foe_hp[FOES], foe_flags[FOES], foe_pic[FOES];
extern unsigned char foe_xl[FOES], foe_xh[FOES], foe_xs[FOES], foe_y[FOES], foe_ys[FOES];
extern unsigned char foe_vxl[FOES], foe_vyl[FOES];
extern signed char   foe_vxh[FOES], foe_vyh[FOES];              /* 8.8 with the low bytes above */
extern unsigned char foe_face[FOES], foe_opt[FOES], foe_mem[FOES][3];   /* mem: free for the kind */
extern unsigned char foe_bump[FOES];                /* set by foemove.s: BUMP_ */
extern unsigned char foe_plant[FOES];               /* the plant it touches, slot + 1, or 0 */
extern int           foe_push;                      /* 8.8, added to an enemy's x speed in the air: wind. special.c writes it */

/* ---- Things of a stage, read by things_step() ---- */
/* Kinds 1 to 11 are the FOE_ numbers and wake as enemies; the rest go to thing_start() in special.c. */
#define THING_CRATE  16         /* option: a SEED_ number, or OPT_BERRY */
#define THING_BERRY  17
#define THING_CUP    18
#define THING_RIBBON 19
#define THING_TIN    20         /* option: a SEED_ number */
#define THING_STATUE 21
#define THING_QUILT  22
#define THING_BUD    23
#define THING_LEAF   24         /* option: LAND_WALL_L or LAND_WALL_R */
#define THING_GUST   25         /* option: from here on it blows not at all, to the right (1) or to the left (2) */
#define OPT_BERRY    4

extern unsigned char thing_col, thing_row, thing_opt;           /* set before thing_start() is called */
void __fastcall__ thing_start(unsigned char kind);

/* ---- Hits. Filled by hit.s, read in the same frame ---- */
#define HIT_BACK  0x80          /* in hit_foe[]: from behind or above */
#define HH_NONE   0
#define HH_FOE    1
#define HH_SHOT   2
#define HH_THIEF  3
#define HH_BOSS   4
#define HD_LEVEL  0
#define HD_DOWN   1
#define HD_UP     2

extern unsigned char hit_foe[FOES];                 /* damage taken this frame, plus HIT_BACK */
extern unsigned char hero_hit;                      /* HH_ */
extern unsigned char hero_hit_by;                   /* its slot */
extern unsigned char boss_hits, boss_hit_dir;       /* damage on the boss's weak box; HD_ */
extern unsigned int  weak_x;                        /* the weak box, set by the boss each frame; weak_w 0 = none */
extern unsigned char weak_y, weak_w, weak_h;

/* ---- Plants. Owner: plants.c ---- */
#define PL_LEAF   0x01          /* plant_on, 0 when free: one of these, plus flags */
#define PL_GOURD  0x02
#define PL_BUD    0x03
#define PL_GBUD   0x04
#define PL_WHAT   0x0f
#define PL_READY  0x20          /* never wilts */
#define PL_BAND   0x40          /* col and row are in band_map */
#define PL_SPRITE 0x80

extern unsigned char plant_on[PLANTS];              /* P */
extern unsigned char plant_col[PLANTS], plant_row[PLANTS], plant_age[PLANTS], plant_side[PLANTS];   /* side: LAND_WALL_ */
extern unsigned int  plant_life[PLANTS];
unsigned char __fastcall__ plant_add(unsigned char col, unsigned char row, unsigned char what);
void __fastcall__ plant_cut(unsigned char slot);
unsigned char __fastcall__ plant_at(unsigned char col, unsigned char row);              /* slot + 1, or 0 */

/* ---- Pickups. Owner: special.c ---- */
extern unsigned char pick_kind[PICKUPS], pick_y[PICKUPS], pick_t[PICKUPS];      /* kind: THING_BERRY to THING_TIN, 0 free */
extern unsigned int  pick_x[PICKUPS];

/* ---- Wind on the washing: special.c sets it, scroll.s runs the bank clock at double speed ---- */
extern unsigned char gust;

/* ---- The boss band. Engine owns the scroll, the lookups and the tiles; boss.c only moves it ---- */
#define BAND_COLS 8             /* column 0 and 7 are the open air beside the machine */
#define BAND_ROWS 5             /* r2 to r6 */
extern unsigned char band_on;                       /* 0 off, 1 on, 2 shows the empty half */
extern int           band_x;                        /* world x of column 1's left edge; may be negative */
extern signed char   band_dx;                       /* pixels moved this frame; hero_step adds it when hero_on_band */
extern unsigned char band_map[BAND_COLS * BAND_ROWS];           /* row by row, from the arena's [band] */
void __fastcall__ band_set(unsigned char col, unsigned char row, unsigned char block);  /* map and picture */

/* ---- Bits, loading, counters ---- */
#define BIT_PUFF    0           /* fx_add's kind */
#define BIT_SPARKLE 1
#define BIT_PIECE   2
#define BIT_SPRIG   3
#define BIT_STAR    4
#define BIT_SCORE   0x80        /* plus the points / 10 */

void __fastcall__ fx_add(unsigned char kind, unsigned int x, unsigned char y);
void __fastcall__ stage_load(unsigned char stage, unsigned char gate);  /* screen off. GATE_BOSS loads the arena */
extern unsigned char drop_part[4], seed_gone;       /* P. play.mjs reads the change from frame to frame */

/* ---- The stage or arena in memory. make-data.mjs writes the header, stage_load() copies it ---- */
#define STAGE_BLOCK 3072
#define STAGE_HEAD  32
#define BOSS_FLATFOOT 0         /* the order of data/bosses.txt */
#define BOSS_KITE     1
#define BOSS_CARRIAGE 2
#define BOSS_BARON    3
#define BOSSES        4

/* An arena block carries its stage's header too, so results can read the par after a boss. */
struct stage_header {
    unsigned char length, gate;                     /* columns */
    unsigned char checkpoints[2];                   /* columns; 0 for none */
    unsigned char song, boss, beds, roof;           /* SONG_, BOSS_ */
    unsigned int  par;                              /* seconds */
    int           wind_push;                        /* 8.8 pixels a frame */
    unsigned int  wind_on, wind_off;                /* frames */
    unsigned char chr_still, chr_far, chr_play, chr_cast;       /* first bank of each sheet */
    unsigned char spare[12];
};
extern unsigned char stage_block[STAGE_BLOCK];
#define stage_head (*(struct stage_header *)stage_block)

/* ---- Tables from data/, one column after another: foe_tab[FT_HP + kind]. LO and HI are the two bytes of 8.8 ---- */
#define FT_HP         0
#define FT_HALF_W     12
#define FT_HEIGHT     24
#define FT_SPEED_LO   36
#define FT_SPEED_HI   48
#define FT_SCORE      60        /* points / 10 */
#define FT_WAKE       72        /* pixels / 8 */
#define FT_FLAGS      84
#define FT_WAIT       96
#define FT_WARN       108
#define FT_SHOT       120       /* FSH_, 0 for none */
#define FT_SHOT_SPEED 132       /* 1/16 pixel */
#define FT_SIZE       144
extern const unsigned char foe_tab[FT_SIZE];

#define SD_DAMAGE  0
#define SD_SPEED   4            /* 1/16 pixel */
#define SD_RISE    8            /* 1/16 pixel */
#define SD_GRAVITY 12           /* 1/256 pixel */
#define SD_RATE    16
#define SD_ALIVE   20
#define SD_TIN     24
#define SD_GROWS   28           /* PL_LEAF, PL_GOURD or 0 */
#define SD_LIFE_LO 32           /* frames, 16 bits */
#define SD_LIFE_HI 36
#define SD_LIFT_LO 40
#define SD_LIFT_HI 44
#define SD_SIZE    48
extern const unsigned char seed_tab[SD_SIZE];

#define BT_HP         0
#define BT_HALF       4
#define BT_WARN       8
#define BT_SPEED_A_LO 12
#define BT_SPEED_A_HI 16
#define BT_SPEED_B_LO 20
#define BT_SPEED_B_HI 24
#define BT_REST_A     28
#define BT_REST_B     32
#define BT_ATTACK_A   36
#define BT_ATTACK_B   40
#define BT_RIDE       44
#define BT_HITS       48
#define BT_KICK       52
#define BT_SHOT_EVERY 56
#define BT_SHOT_SPEED 60        /* 1/16 pixel */
#define BT_SCORE_LO   64        /* points / 10, 16 bits */
#define BT_SCORE_HI   68
#define BT_SIZE       72
extern const unsigned char boss_tab[BT_SIZE];

/* ---- Cheats: pc_switch[] ---- */
#define SW_EVERGREEN  0
#define SW_DEEP_ROOTS 1
#define SW_FULL_TINS  2
#define SW_PICK_STAGE 3
#define SW_ONE_POP    4

/* ---- PocketCart Link, beside the standard codes in pcart.h ---- */
#define EV_GATE       0x10
#define EV_BOSS_DOWN  0x11
#define EV_RESULTS    0x12
#define EV_TRY_LOST   0x13
#define EV_FULL_BLOOM 0x14
#define EV_PICKUP     0x15
#define EV_LEAF       0x16      /* the first of a stage */
#define EV_ARENA      0x17
#define EV_QUILT      0x18

#define CUE_LEAF  16
#define CUE_THROW 17
#define CUE_ROW   18
#define CUE_BOSS  19
#define CUE_TRY   20

#define FX_STAGE_1 16           /* the next stage's tint is one more */
#define FX_BLOOM   21
#define FX_GATE    22

#endif
