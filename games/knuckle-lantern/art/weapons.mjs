// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

export const WEAPON_NAMES = ["PIN", "PAN"];
// In the air a weapon spins flat, seen from above: eight views, an eighth of a turn apart.
export const TURNS = Array.from({ length: 8 }, (_, i) => `TURN${i}`);
export const POSE_NAMES = ["GROUND", "UP", "FWD", "DIAG", "DOWN", ...TURNS];

const H = 0x40;
const V = 0x80;

export const WEAPON_TILES = {
  PIN_V: `
    ...rr...
    ..ryyr..
    ..ryyr..
    ...rr...
    .rrrrrr.
    .rwwyyr.
    .rwwyyr.
    .rwwyyr.
  `,
  PIN_H: `
    ........
    ....rrrr
    .rr.rwww
    ryyrrwww
    ryyrryyy
    .rr.ryyy
    ....rrrr
    ........
  `,
  PIN_D: `
    .....rr.
    ....ryyr
    ....ryyr
    ..rrrrr.
    ..rwwyyr
    .rwwyyr.
    .rwwyyr.
    rwwyyr..
  `,
  PIN_FAR: `
    .rr.....
    ryyrrr..
    ryyrwwrr
    .rrrwwww
    ...rywww
    ...ryyyy
    ....rryy
    ......rr
  `,
  PIN_NEAR: `
    r.......
    wrrr....
    wryyr...
    ryyyyr..
    ryrryrr.
    ryryyryr
    .rryyrr.
    ...rr...
  `,
  PIN_END: `
    ..rrrr..
    .ryyyyr.
    ryyrryyr
    ryrwyryr
    ryryyryr
    ryyrryyr
    .ryyyyr.
    ..rrrr..
  `,
  PAN_FACE: `
    ........
    ..++++..
    .+####+.
    .+####+.
    +##+###+
    +#+####+
    +#+####+
    +#+####+
  `,
  PAN_NECK: `
    +#+####+
    +######+
    +######+
    +######+
    .+####+.
    .+####+.
    ..++++..
    ...##...
  `,
  PAN_V: `
    ...##...
    ...##...
    ..####..
    ..#++#..
    ..#++#..
    ..#++#..
    ..#++#..
    ...##...
  `,
  PAN_H: `
    ........
    ........
    .#####..
    #++++###
    #++++###
    .#####..
    ........
    ........
  `,
  PAN_D: `
    ......##
    .....##.
    ....###.
    ...#++#.
    ..#++#..
    ..#++#..
    .#++#...
    ..##....
  `,
  PAN_FLAT_L: `
    .......+
    .....++#
    ....+##+
    ###.+#+#
    #+++#+##
    ###..#++
    .....###
    .......#
  `,
  PAN_FLAT_R: `
    +++++...
    #####++.
    +######+
    #######+
    ######+#
    ++++++##
    ######..
    ####....
  `,
  PAN_DISC: `
    ...+++..
    .++###..
    +#####..
    +#+###..
    #+####..
    ##++++..
    .#####..
    ...###..
  `,
  PAN_NEAR: `
    ...##...
    ..####..
    ..#++#..
    ..#++#..
    ...##...
    ........
    ........
    ........
  `,
  PAN_SLANT: `
    .....##.
    ...###..
    ..#++#..
    .#++#...
    ..##....
    ........
    ........
    ........
  `,
};

// The pan is iron: it takes the owner's outline and skin colours, and turns red and yellow in the FX palette.
export const OWNER_COLOURS = /^PAN_/;

const PIN_SIDE = [["PIN_H", -8, -10, 0], ["PIN_H", 0, -10, H]];
const PIN_RIGHT = [["PIN_NEAR", 0, -8, 0], ["PIN_FAR", -8, -10, 0]];
const PIN_FRONT = [["PIN_END", -4, -10, 0]];
const PIN_LEFT = [["PIN_NEAR", -8, -8, H], ["PIN_FAR", 0, -10, H]];
const DISC = [["PAN_DISC", -6, -10, 0], ["PAN_DISC", -2, -10, H]];

// Parts are [tile, dx, dy, flip] from the grip. On the ground the anchor is the middle of the lower edge.
// A turning pan lists its disc before its handle, so that the handle goes first when the sprites run out.
export const WEAPON_POSES = {
  PIN: {
    TURN0: PIN_SIDE, TURN1: PIN_RIGHT, TURN2: PIN_FRONT, TURN3: PIN_LEFT,
    TURN4: PIN_SIDE, TURN5: PIN_RIGHT, TURN6: PIN_FRONT, TURN7: PIN_LEFT,
    GROUND: [["PIN_H", -8, -8, 0], ["PIN_H", 0, -8, H]],
    UP: [["PIN_V", -4, -14, 0], ["PIN_V", -4, -6, V]],
    FWD: [["PIN_H", -2, -4, 0], ["PIN_H", 6, -4, H]],
    DIAG: [["PIN_D", 0, -14, 0], ["PIN_D", -2, -6, H | V]],
    DOWN: [["PIN_V", -4, -2, 0], ["PIN_V", -4, 6, V]],
  },
  PAN: {
    TURN0: [["PAN_FLAT_R", -2, -10, 0], ["PAN_FLAT_L", -10, -10, 0]],
    TURN1: [...DISC, ["PAN_SLANT", -11, -2, 0]],
    TURN2: [...DISC, ["PAN_NEAR", -4, -2, 0]],
    TURN3: [...DISC, ["PAN_SLANT", 3, -2, H]],
    TURN4: [["PAN_FLAT_R", -6, -10, H], ["PAN_FLAT_L", 2, -10, H]],
    TURN5: [...DISC, ["PAN_SLANT", 3, -18, H | V]],
    TURN6: [...DISC, ["PAN_NEAR", -4, -18, V]],
    TURN7: [...DISC, ["PAN_SLANT", -11, -18, V]],
    GROUND: [["PAN_FLAT_L", -8, -8, 0], ["PAN_FLAT_R", 0, -8, 0]],
    UP: [["PAN_FACE", -4, -20, 0], ["PAN_NECK", -4, -12, 0], ["PAN_V", -4, -4, 0]],
    FWD: [["PAN_H", -4, -4, 0], ["PAN_FACE", 4, -8, 0], ["PAN_FACE", 4, 0, V]],
    DIAG: [["PAN_FACE", 1, -22, 0], ["PAN_NECK", 1, -14, 0], ["PAN_D", -2, -6, 0]],
    DOWN: [["PAN_V", -4, -4, V], ["PAN_NECK", -4, 4, V], ["PAN_FACE", -4, 12, V]],
  },
};

export const NO_WEAPON = 0xff;

// Where the fist is in each body frame, facing right, and the pose of the weapon in it.
export const HANDS = {
  IDLE0: [7, -22, "DIAG"],
  IDLE1: [7, -18, "DIAG"],
  WALK0: [5, -16, "DIAG"],
  WALK1: [4, -18, "DIAG"],
  WALK2: [5, -16, "DIAG"],
  WALK3: [4, -18, "DIAG"],
  RUN0: [8, -15, "DIAG"],
  RUN1: [9, -17, "DIAG"],
  RUN2: [8, -15, "DIAG"],
  JAB: [13, -20, "FWD"],
  CROSS: [13, -20, "FWD"],
  UPPER_WIND: [5, -14, "DIAG"],
  UPPER: [7, -34, "UP"],
  KICK: [5, -22, "DIAG"],
  SPIN_WIND: [5, -20, "DIAG"],
  SPIN_KICK: [-7, -20, "DOWN"],
  JUMP: [5, -18, "DIAG"],
  FALL: [6, -20, "DIAG"],
  AIR_KICK: [5, -22, "DIAG"],
  RUSH_PUNCH: [13, -17, "FWD"],
  SLIDE: [4, -12, "DIAG"],
  CHARGE0: [-8, -10, "UP"],
  CHARGE1: [-8, -10, "UP"],
  SLAM_UP: [-8, -30, "UP"],
  SLAM_DOWN: [5, -6, "FWD"],
  HURT_HIGH: [5, -20, "DIAG"],
  HURT_LOW: [6, -8, "FWD"],
  LAUNCHED: null,
  TUMBLE: null,
  DOWN: null,
  GETUP: [7, -10, "DIAG"],
  WIN0: [7, -32, "UP"],
  WIN1: [7, -36, "UP"],
  TAUNT: [8, -20, "DIAG"],
  WHIRL0: [5, -20, "DIAG"],
  WHIRL1: [5, -20, "DIAG"],
  SWING_WIND: [-8, -30, "UP"],
  SWING: [13, -20, "FWD"],
  THROW: null,
  POSE_CHILI: [6, -20, "UP"],
  POSE_MOCHI: [7, -20, "DIAG"],
  POSE_NOODLE: [5, -18, "DIAG"],
};
