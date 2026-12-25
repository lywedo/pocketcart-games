/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef TUNE_H
#define TUNE_H

#define PROFILE 0

/* Shards on the ground: turns of 8 frames, because one of the 8 patches is counted each frame. */
#define SHARD_TIME 60

/* Frames after a hit in which the Cat feels no other ember. */
#define CAT_SORE 40

/* Assembly reads these tables by the same offsets: bytes only, and no table over 256 bytes. */

enum {
    FS_HP, FS_SPEED, FS_CHEW_WET, FS_CHEW_BAKED, FS_CHEW_CRACKED, FS_HALF,
    FS_POINTS, FS_FLAGS, FS_MIND, FS_WARN, FS_REST, FS_PALETTE, FS_BYTES
};
enum { MIND_WALK, MIND_FLY, MIND_DASH, MIND_HOP, MIND_SHOOT, MIND_SIDE };
extern const unsigned char foe_stats[];

enum { HT_SPEED, HT_GAP, HT_SHOT, HT_BYTES };
extern const unsigned char heat_table[];

/* At once in the field; frames of calm between two waves; the pincer's speed up and down;
   frames a restless enemy needs for a wall that its kind goes round. */
extern const unsigned char most_big, most_ants, wave_calm, side_slow, restless_chew;

enum {
    SA_PASS, SA_STOP, SA_BAKE, SA_CRACK, SA_SMASH, SA_CLEAR,
    SA_BOUNCE, SA_TURN, SA_POT, SA_POT_LOST, SA_STAND
};
extern const unsigned char shot_rule[32];

extern const unsigned char step_cost[16];
extern const unsigned char slack;

enum {
    PT_SPEED, PT_SLIDE, PT_SLIDE_FROM, PT_EMBER, PT_EMBER_GAP, PT_EMBERS, PT_CHIPS,
    PT_SAFE, PT_GOLD, PT_LUMPS, PT_LUMP_EVERY, PT_MENDS, PT_MENDS_MAX, PT_MEMORY, PT_BYTES
};
extern const unsigned char pot_tune[PT_BYTES];

enum { JT_AWAKE, JT_ASLEEP, JT_RANGE, JT_HOP, JT_RESTLESS, JT_BYTES };
extern const unsigned char jar_tune[JT_BYTES];

enum { GT_TIME, GT_EMBERS, GT_GAP, GT_BYTES };
extern const unsigned char glaze_tune[];
extern const unsigned char glaze_back;

extern const unsigned char seed_speed;
enum { VT_WARN, VT_STEAM, VT_REST, VT_BYTES };
extern const unsigned char vent_tune[VT_BYTES];

enum {
    CM_HITS, CM_AWAY, CM_LOOK, CM_MARK, CM_REACH, CM_HOLD,
    CM_JERK, CM_JERK_HITS, CM_LEAVE, CM_BLUFF, CM_ANTS, CM_TWICE, CM_BYTES
};
extern const unsigned char cat_moves[];

enum { SC_JAR_BACK, SC_JAR_HOME, SC_WALL, SC_GOLD_RIM, SC_CAT, SC_BYTES };
extern const unsigned int score_tune[SC_BYTES];
/* In tens too: a mend for every so many points. */
extern const unsigned int mend_every;

#endif
