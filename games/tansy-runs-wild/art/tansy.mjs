// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Facing right. `#` ink, `y` mustard, `s` skin and leather; on the popper `o` is brass and `w` its shine.

const BRASS = 3;
const COAT = 0;

const forward = `
  ......##
  #####ww#
  wwwwwww#
  ooooooo#
  #####oo#
  #ww#..##
  #oo#....
  ####....
`;

const forwardKick = `
  ....##..
  ####w#w.
  wwwww#ww
  ooooo#ww
  ####o#w.
  #w#.##..
  #o#.....
  ###.....
`;

const up = `
  #......#
  #wwwwoo#
  .#wwoo#.
  ..#wo###
  ..#wo#w#
  ..#wo#o#
  ..#wo###
  ..#wo#..
`;

const upKick = `
  ..wwww..
  #..ww..#
  #wwwwoo#
  .#wwoo##
  ..#wo#w#
  ..#wo#o#
  ..#wo###
  ..#wo#..
`;

const raisedArm = `
  ..#ss#..
  ..#ssy#.
  ..#yyy#.
  .#yyyy#.
  .#yyy#..
  .#yy#...
  #yyy#...
  ####....
`;

const diagonal = `
  ...####.
  ...#www#
  ..##wwo#
  .#ww#oo#
  #wwoo##.
  #woo##..
  .##oww#.
  ..#####.
`;

const diagonalKick = `
  .....ww.
  ..###.ww
  ..#ww#.w
  .##wo#..
  #ww#o#..
  #woo#...
  .##ow#..
  ..####..
`;

const down = `
  ..#wo#..
  ###wo#..
  #w#wo#..
  #o#wo#..
  ###wo#..
  .#wwoo#.
  #wwwwoo#
  #......#
`;

const downKick = `
  ..#wo#..
  ###wo#..
  #w#wo#..
  ##wwoo#.
  #wwwwoo#
  #..ww..#
  ..wwww..
  ...ww...
`;

const STAND_TOP = `
  .....#####......
  ....#yyyyy#.....
  ....#yyyyys#....
  ....#ssssss#....
  .####yyyyyy###..
  #yyyyyyyyyyyyy#.
  .##############.
  ..###ssssssss#..
  .####sss#ss#s#..
  .####sss#ss#s#..
  ..###ssssssss#..
  .##.#yssssy##...
  .#.#yyyyyyyy##..
  ..##yyyy#yyss#..
  .#ss#yyyy##ss#..
  #sss#yyyyyy##...
  #s#s#ssssss#....
  .###yyyyyyyy#...`;

const STAND_1 = `${STAND_TOP}
  ...#yyy##yyy#...
  ...####..####...
  ...###....###...
  ...#ss#...#ss#..
  ...#sss#..#sss#.
  ...#####..#####.
`;

const STAND_2 = `
  ................${STAND_TOP}
  ...####..####...
  ...###....###...
  ...#ss#...#ss#..
  ...#sss#..#sss#.
  ...#####..#####.
`;

const HAT = `
  ......#####.....
  .....#yyyyy#....
  .....#yyyyys#...
  .....#ssssss#...
  ..####yyyyyy###.
  .#yyyyyyyyyyyyy#
  ..##############
  .....###sssssss#`;

const STRIDE = `${HAT}
  ##.#####ss#ss#s#
  .#######ss#ss#s#
  ..##..##sssssss#
  .....#yssssy##..
  ..####yyyyyyy##.
  .#ss#yyyy#yyss#.
  #sss#yyyyy##ss#.
  #s#s#yyyyyyy##..`;

const PASS = `${HAT}
  .#..####ss#ss#s#
  .#######ss#ss#s#
  ..###.##sssssss#
  .....#yssssy##..
  ....#yyyyyyyy##.
  ..###yyyy#yyss#.
  .#ss#yyyyy##ss#.
  #sss#yyyyyyy##..`;

const RUN_1 = `${STRIDE}
  .##.#sssssss#...
  ...#yyyyyyyyy#..
  ..#yyyy##yyyyy#.
  .####.....#####.
  #ss##......####.
  #sss#.......#ss#
  .###........#ss#
  ............####
`;

const RUN_2 = `${PASS}
  #s#s#sssssss#...
  .##.#yyyyyyyy#..
  ....#yyyy#yyy#..
  .##.#####.###...
  #ss####..###....
  #sss##...#ss#...
  .###.....#sss#..
  .........#####..
`;

const RUN_3 = `${PASS}
  #s#s#sssssss#...
  .##.#yyyyyyyy#..
  ....#yyyyyyyy#..
  ...######.###...
  ..#ss##.####....
  ..#sss#.#ss#....
  ...####.#sss#...
  ........#####...
`;

const RUN_4 = `${STRIDE}
  .##.#sssssss#...
  ...#yyyyyyyyy#..
  ..#yyyyy##yyy##.
  ..####...#####..
  ####......####..
  #ss#.......#s##.
  #ss##......#ss#.
  .####......####.
`;

const RUN_5 = `${PASS}
  #s#s#sssssss#...
  .##.#yyyyyyyy#..
  ....#yyy#yyyy#..
  ...####.#####...
  .####....###....
  #ss##....#s##...
  #sss#....#ss##..
  .###.....#####..
`;

const RUN_6 = `${PASS}
  #s#s#sssssss#...
  .##.#yyyyyyyy#..
  ....#yyyyyyyyy#.
  ....###..#####..
  ....##...#ss##..
  ...#ss#..#sss#..
  ...#sss#..###...
  ...#####........
`;

const JUMP = `${HAT}
  .....###ss#ss#s#
  ....####ss#ss#s#
  ...##.##sssssss#
  ..##.#yssssy##..
  ..#.#yyyyyyyy##.
  ..###yyyy#yyss#.
  .#ss#yyyyy##ss#.
  #sss#yyyyyyy##..
  #s#s#sssssss#...
  .###yyyyyyyyy#..
  ..#yyyyyyyyyy##.
  ..####..#######.
  .#ss##..#sss#...
  .#sss#..#####...
  ..####..........
  ................
`;

const FALL = `
  ......#####.....
  .#...#yyyyy#....
  .##..#yyyyys#...
  .###.#ssssss#...
  ..####yyyyyy###.
  .#yyyyyyyyyyyyy#
  ..##############
  .....###sssssss#
  .....###ss#ss#s#
  .....###ss#ss#s#
  ......##sssssss#
  .###.#yssssy##..
  #sss#yyyyyyyy##.
  #s#s#yyyy#yyss#.
  .###yyyyyy##ss#.
  ...#yyyyyyyy##..
  ...#sssssssss#..
  ..#yyyyyyyyyyy#.
  .#yyyyy##yyyyy#.
  .#####..#######.
  ..###....####...
  .#ss#.....#ss#..
  .#sss#....#sss#.
  ..####....#####.
`;

const LAND = `
  ................
  ................
  ................${STRIDE}
  .##.#sssssss#...
  ..#yyyyyyyyyyy#.
  .#ss#######ss##.
  .#sss#...#sss#..
  .#####...#####..
`;

const TUMBLE = `
  .....#####......
  ...##yyyyy##....
  ..#yyyyyyyyy##..
  .##ssssssssss#..
  #yyyyyyyyyyyyy#.
  .###############
  #yy####ss#ss#s#.
  #yyy###ss#ss#s#.
  #yyyy#sssssss#..
  #yyyyy#####ss#..
  #syyyyyyyy#ss#..
  .#ssyyyyyyy###..
  .##sssyyyy#sss#.
  ..###sssss#sss#.
  ....###########.
  ................
`;

const DUCK = `
  ......#####.....
  .....#yyyyys#...
  .....#ssssss#...
  ..####yyyyyy###.
  .#yyyyyyyyyyyyy#
  ..##############
  ...####ss#ss#s#.
  ..#####ss#ss#s#.
  .##.##sssssss#..
  ..###yyyyyyy##..
  .#ss#yyyy#yyss#.
  #sss#yyyyy##ss#.
  #s#s#sssssss##..
  .####yyyyyyy###.
  .#sss#####sss##.
  .##############.
`;

const HURT = `
  .....#####......
  ....#yyyyys#....
  ..###ssssss###..
  .#yyyyyyyyyyyy#.
  ..############..
  ................
  .....######.....
  ..####ssssssss#.
  .#####s##ss##s#.
  .##.##ssssssss#.
  .....#sss##ss#..
  .###.##ssss###..
  #sss#yyyyyy#ss#.
  #ss#yyyyyyyyss#.
  .###yyyyyyy###..
  ..#yyyyyyyyy#...
  ..#sssssssss#...
  .#yyyyyyyyyyy#..
  .#yyyy##yyyyy##.
  .####....######.
  .###.......####.
  #ss#.......#sss#
  #sss#......#ss#.
  .####......###..
`;

const DOWN = `
  ....#####.......
  ...#yyyyys#.....
  ...#yyyyyys#....
  ...#sssssss#....
  .###yyyyyyy###..
  #yyyyyyyyyyyyy#.
  .##############.
  ..####sssss##...
  ..####s###s#....
  .####sssss##....
  .##yyyyyyyy#....
  .#yyy#yyyyyy#...
  .#yyys#yyyyy###.
  #sss##ssssss##s#
  #ssss#yyyyy#sss#
  .###############
`;

const FRONT_HAT = `
  .....######.....
  ....#yyyyyy#....
  ....#yyyyyy#....
  ....#ssssss#....
  .####yyyyyy####.
  #yyyyyyyyyyyyyy#
  .##############.`;

const FRONT_LEGS = `
  ....##ssss##....
  ...#yyyyyyyy#...
  ..#yyy#..#yyy#..
  ..###......###..
  ..###......###..
  .#ss#......#ss#.
  .#sss#....#sss#.
  .#####....#####.
`;

const TURN = `${FRONT_HAT}
  ...#ssssssss#...
  ...#ss#ss#ss#...
  ...#ss#ss#ss#...
  ...#ssssssss#...
  ....##ssss##....
  ...##yyssyy##...
  ..#yyyyyyyyyy#..
  ....#syyyys#....
  ....#syyyys#....${FRONT_LEGS}`;

const CHEER_TOP = `${FRONT_HAT}
  ##.#ssssssss#.##
  ss##s#ssss#s##ss
  ss##s#ssss#s##ss
  #y##ss#ss#ss##y#
  #yy##ss##ss##yy#
  .#yyy#ssss#yyy#.
  ....#yyyyyy#....
  ....#yyyyyy#....
  ....#yyyyyy#....`;

const CHEER_HOP = `
  ...###ssss###...
  ...#yyyyyyyy#...
  ..#yyyy##yyyy#..
  .####......####.
  #ss#........#ss#
  #sss#......#sss#
  .####......####.
  ................
`;

const PAGES = { ground: 0, air: 1, low: 2, story: 3 };
const popper = (art, x, y) => ({ art, x, y, palette: BRASS });
const upwards = (art) => ({ layers: [popper(art, 5, -32), { art: raisedArm, x: 5, y: -24, palette: COAT }] });
const ducking = (art, x) => ({ page: PAGES.low, layers: [popper(art, x, -8), { art: DUCK, x: -8, y: -16, palette: COAT }] });

/** Pages that also hold the arms, always at the same tile numbers, so that any body can go with any arm. */
export const armPages = [PAGES.ground, PAGES.air, PAGES.low, PAGES.story];

/** Her pictures in the order of their PIC_ numbers. page: which of the six pages of 64 tiles sprite slot 2 shows. */
export const pictures = [
  { name: "STAND_1", page: PAGES.ground, art: STAND_1 },
  { name: "STAND_2", page: PAGES.ground, art: STAND_2 },
  { name: "RUN_1", page: PAGES.ground, art: RUN_1 },
  { name: "RUN_2", page: PAGES.ground, art: RUN_2 },
  { name: "RUN_3", page: PAGES.ground, art: RUN_3 },
  { name: "RUN_4", page: PAGES.ground, art: RUN_4 },
  { name: "RUN_5", page: PAGES.ground, art: RUN_5 },
  { name: "RUN_6", page: PAGES.ground, art: RUN_6 },
  { name: "JUMP", page: PAGES.air, art: JUMP },
  { name: "FALL", page: PAGES.air, art: FALL },
  { name: "LAND", page: PAGES.air, art: LAND },
  { name: "DUCK", ...ducking(forward, 4) },
  { name: "HURT", page: PAGES.low, art: HURT },
  { name: "TUMBLE", page: PAGES.air, layers: [{ art: TUMBLE, x: -8, y: -20, palette: COAT }] },
  { name: "TURN", page: PAGES.story, art: TURN },
  { name: "CHEER_1", page: PAGES.story, art: `${CHEER_TOP}${FRONT_LEGS}` },
  { name: "CHEER_2", page: PAGES.story, layers: [{ art: `${CHEER_TOP}${CHEER_HOP}`, x: -8, y: -28, palette: COAT }] },
  { name: "ARM_FWD", page: 0, layers: [popper(forward, 4, -14)] },
  { name: "ARM_FWD_KICK", page: 0, layers: [popper(forwardKick, 4, -14)] },
  { name: "ARM_UP", page: 0, ...upwards(up) },
  { name: "ARM_UP_KICK", page: 0, ...upwards(upKick) },
  { name: "ARM_DIAG", page: 0, layers: [popper(diagonal, 6, -20)] },
  { name: "ARM_DIAG_KICK", page: 0, layers: [popper(diagonalKick, 6, -20)] },
  { name: "ARM_DOWN", page: 0, layers: [popper(down, -4, -8)] },
  { name: "ARM_DOWN_KICK", page: 0, layers: [popper(downKick, -4, -8)] },
  { name: "DUCK_KICK", ...ducking(forwardKick, 4) },
  { name: "DOWN", page: PAGES.low, art: DOWN },
];

/** The poses that need an ARM_ picture with them; the others show the popper themselves or have put it away. */
export const armed = ["STAND_1", "STAND_2", "RUN_1", "RUN_2", "RUN_3", "RUN_4", "RUN_5", "RUN_6", "JUMP", "FALL", "LAND"];
