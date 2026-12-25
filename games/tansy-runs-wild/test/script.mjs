// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Reads a .play file and plays it: play() is a generator that gives the buttons of a frame and takes what came of them.

export const PAD = { a: 128, b: 64, select: 32, start: 16, up: 8, down: 4, left: 2, right: 1 };
const { a: A, b: B, up: UP, down: DOWN, left: LEFT, right: RIGHT } = PAD;

const FIRST_LINE = 80;
const BLOCK = 16;
const TAP = 2;
const FULL_JUMP = 24;
const PRESS = 3;
const BEGINS_IN = 600;
const FIRE_EVERY = 11;
const [TAP_OF_A, TAP_OF_B] = [14, 4];
const JUMPS_UP = 3;                  // blocks
const CARE = 240;                    // frames that a careful player waits for an enemy to come
const LOOKS_AHEAD = 88;
const PEAK_AFTER = 13;               // frames from a jump to where the seed for a bud is shot

const HEAD = ["cheats", "events", "agrees", "crowd"];    // words that say something of the whole run
const SCREENS =["", "TITLE", "CARD", "PLAY", "ARENA", "RESULT", "OVER", "END"];
const BOSS = ["OFF", "WARN", "MOVE", "ATTACK", "REST", "SLACK", "BUCK", "GUARD", "TIRED", "THROWN", "DOWN"];
const [SLACK, GUARDS, TIRED, FALLEN] = ["SLACK", "GUARD", "TIRED", "DOWN"].map((name) => BOSS.indexOf(name));
const [HURT, DOWN_AND_OUT] = [4, 5];
const MOUND = 128;                   // the middle of the kite's arena
const KIND = { none: 0, snips: 1, nibs: 2, rolly: 3, whirr: 4, magpie: 5, tom: 6, huff: 7, drencher: 8, edger: 9, clip: 10 };
const KITE = 11;                     // the one she rides
const STAY = [KIND.tom, KIND.huff];  // nobody waits for those to come
const FOE_STATES = ["walks", "waits", "warns", "shoots", "thrown", "held"];
const [WALKS, WAITS, , , FLUNG, HELD] = FOE_STATES.keys();
const SAFE = 0x40;
const HIGH = [0, 28, 8, 24, 16, 16, 32, 16, 24, 16, 24];
const WIDE = [0, 5, 10, 10, 8, 8, 5, 8, 8, 6, 10];
const MOVES = 2;                     // the boss, in the list above
const [ARENA_LEFT, ARENA_RIGHT] = [56, 200];
const [CANOPY, LAWN] = [112, 192];   // lines of the Baron's arena
const DRAINS = [48, 128, 208];
const MIDDLE = 128;
const [BLADES, SEATS] = [4, 5];      // the slots of the carriage's blades and of the Baron
const ON_SPRITES = 0x80;             // plant_on of a bud in an arena with a band
const [WHAT_GROWS, BUD] = [0x0f, 3];  // of plant_on
const [HOP_ACROSS, RUN_UP] = [30, 48];
const [SPRIG, SPRIGS_FROM] = [0x52, 239];     // its tile, and the line below which a sprite is hidden
const FALL = 0.5;                   // pixels a frame, more in each frame
const SEED_LIVES = 28;
const REACH = 130;                   // pixels that a level seed flies
const SEEDS_A_BED = 3;               // before it is left alone
const CRATE_SHOTS = 3;
const AIMS = [
  { hold: 0, up: 12, across: 5, rise: 0 },
  { hold: UP, up: 16, across: 3.44, rise: 3.44, slant: true },
  { hold: UP, up: 20, across: 0, rise: 5 },
  { hold: DOWN, up: 6, across: 5, rise: 0 },
];

const FROM_A_HOP = { hold: A, up: 28, across: 5, rise: 0 };

export class PlayError extends Error {}

const COMPARE = {
  "<": (a, b) => a < b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, ">=": (a, b) => a >= b, "=": (a, b) => a === b,
};

export const rowOf = (s) => (s.y - FIRST_LINE) / BLOCK;
const near = (s) => s.foes.filter(({ kind, st, hp, flags }) => kind && hp && st !== WAITS && !(flags & SAFE));

const NUMBERS = {
  x: (s) => s.x / BLOCK,
  feet: (s) => s.y,
  row: rowOf,
  hearts: (s) => s.hearts,
  tries: (s) => s.tries,
  beds: (s) => s.beds,
  score: (s) => s.score * 10,
  tin: (s) => s.tinCount,
  plants: (s) => s.plants.filter(Boolean).length,
  leaves: (s) => s.leaves,
  wind: (s) => s.wind,
  gate: (s) => s.gate,
  "boss-hp": (s) => s.bossHp,
  "boss-gap": (s) => (s.x < s.bossX ? s.bossX - s.x : Math.max(0, s.x - s.bossX - s.bossWide)),
  "foe-gap": (s) => Math.min(999, ...near(s).map((f) => Math.abs(f.x - s.x))),
  "kite-gap": (s) => Math.min(999, ...s.foes.filter(({ kind }) => kind === KITE).map((f) => f.x - s.x).filter((gap) => gap > -24)),
  foes: (s) => near(s).length,
  "foe-hp": (s) => near(s).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]?.hp ?? 0,
};
const YES = {
  ground: (s) => !s.air,
  air: (s) => !!s.air,
  "on-plant": (s) => !!s.onPlant,
  "on-band": (s) => !!s.onBand,
  thrown: (s) => !!s.thrown,
  falling: (s) => !!s.air && s.vy > 0,
  safe: (s) => s.safe > 0,
};

/** "a < 3 or ground" as a function of the state and of what has been seen since the wait began. */
function condition(words, where) {
  if (!words.length) throw new PlayError(`${where}: a condition is missing`);
  const parts = words.join(" ").split(/ or /).map((text) => {
    const [head, ...rest] = text.split(" ");
    const not = head === "not";
    const [what, one, two] = not ? rest : [head, ...rest];
    const test = single(what, one, two, where);
    return not ? (s, w) => !test(s, w) : test;
  });
  return (s, wait) => parts.some((part) => part(s, wait));
}

function single(what, one, two, where) {
  if (what === "screen") {
    const id = SCREENS.indexOf(one);
    if (id < 1) throw new PlayError(`${where}: no screen "${one}"`);
    return (s) => s.screen === id;
  }
  if (what === "boss") {
    const id = BOSS.indexOf(one);
    if (id < 0) throw new PlayError(`${where}: no boss state "${one}"`);
    return (s) => s.boss === id;
  }
  if (what === "event") {
    const code = parseInt(one, 16);
    return (s, wait) => s.events.slice(wait.events).includes(code);
  }
  if (Object.hasOwn(KIND, what)) {
    const [state, beaten] = [FOE_STATES.indexOf(one), one === "beaten"];
    if (state < 0 && !beaten) throw new PlayError(`${where}: no state "${one}" of an enemy`);
    return (s) => s.foes.some(({ kind, st, hp }) => kind === KIND[what] && (beaten ? !hp : hp && st === state));
  }
  if (Object.hasOwn(YES, what)) return YES[what];
  if (!Object.hasOwn(NUMBERS, what)) throw new PlayError(`${where}: "${what}" is not a condition`);
  const value = NUMBERS[what];
  if (Object.hasOwn(COMPARE, one)) {
    const [compare, n] = [COMPARE[one], Number(two)];
    if (Number.isNaN(n)) throw new PlayError(`${where}: ${what} is compared with "${two}"`);
    return (s) => compare(value(s), n);
  }
  const n = Number(one);
  if (Number.isNaN(n)) throw new PlayError(`${where}: ${what} needs a number`);
  if (what === "x") return (s, wait) => (wait.from <= n ? value(s) >= n : value(s) <= n);
  return (s) => value(s) === n;
}

const padOf = (word, where) => word.split("+").reduce((bits, name) => {
  if (!Object.hasOwn(PAD, name)) throw new PlayError(`${where}: no button "${name}"`);
  return bits | PAD[name];
}, 0);

/** Lines of a file as [{ line, words }], with "repeat n" ... "end" unrolled. */
export function readScript(text, file) {
  const lines = text.split("\n").map((raw, i) => ({ line: i + 1, words: raw.replace(/#.*/, "").trim().split(/\s+/).filter(Boolean) })).filter(({ words }) => words.length);
  const out = [];
  const open = [{ list: out, times: 1 }];
  for (const step of lines) {
    if (step.words[0] === "repeat") open.push({ list: [], times: Number(step.words[1]) });
    else if (step.words[0] === "end") {
      const { list, times } = open.pop();
      if (!open.length) throw new PlayError(`${file} line ${step.line}: "end" without "repeat"`);
      for (let i = 0; i < times; i++) open.at(-1).list.push(...list);
    } else open.at(-1).list.push(step);
  }
  if (open.length > 1) throw new PlayError(`${file}: a "repeat" has no "end"`);
  const cheats = out.filter(({ words }) => words[0] === "cheats").flatMap(({ words }) => words.slice(1));
  const expected = out.filter(({ words }) => words[0] === "events").flatMap(({ words }) => words.slice(1).map((w) => parseInt(w, 16)));
  const agrees = out.some(({ words }) => words[0] === "agrees");
  const crowd = out.some(({ words }) => words[0] === "crowd");
  return { file, cheats, expected, agrees, crowd, steps: out.filter(({ words }) => !HEAD.includes(words[0])) };
}

/** Yields { pad, shot?, views?, where } and gets the state after that frame. ground: groundOf() of state.mjs. */
export function* play({ steps, file }, first, { flights = null, ground = null } = {}) {
  let s = first;
  let arc = null;
  let most = 0;                      // the most health the boss has had
  let avoid = true;
  const bare = [];                   // of each stage, the beds that "travel right planting" still has to shoot at
  let where = file;
  let shot = null;
  let views = null;                   // "look": the area in which pcart-check counts the different pictures
  const cracked = new Set();           // columns of an arena, known by their sprigs: PocketCart does not show the map

  function* frame(pad) {
    const picture = shot;
    const before = s;
    shot = null;
    s = yield { pad, shot: picture, views, where };
    if (arc) follow(before);
    if (SCREENS[s.screen] !== "ARENA") cracked.clear();
    else for (let i = 0; i < s.oam.length; i += 4) if (s.oam[i] < SPRIGS_FROM && s.oam[i + 1] === SPRIG) cracked.add((s.oam[i + 3] + 4) >> 4);
  }
  const stop = (why) => {
    throw new PlayError(`${where}: ${why}. Stage ${s.stage + 1}, gate ${s.gate}, Tansy at column ${(s.x / BLOCK).toFixed(1)} row ${rowOf(s).toFixed(2)}, `
      + `state ${s.st}, ${s.hearts} hearts, ${s.tries} tries, screen ${SCREENS[s.screen]}, boss ${BOSS[s.boss]} ${s.bossHp}`);
  };

  /** The buttons with which a seed fired now meets this enemy as it moves now, or 0. side: 1 when it is on the right. */
  const aimAt = (f, side) => {
    const [vx, vy] = f.st === WALKS || f.st === FLUNG ? [f.vx / 256, f.vy / 256] : [0, 0];
    const bounds = f.kind === KIND.clip && f.st === WALKS;
    const meets = ({ up, across, rise }) => {
      for (let t = 1; t < SEED_LIVES; t++) {
        const [dx, line] = [s.x + side * across * t - f.x - vx * (t + 1), s.y - up - rise * t];
        const feet = Math.min(f.y + vy * (t + 1) + (bounds ? FALL / 2 * (t + 1) ** 2 : 0), bounds ? LAWN : Infinity);
        if (Math.abs(dx) < WIDE[f.kind] + 1 && line < feet && line > feet - HIGH[f.kind]) return true;
      }
      return false;
    };
    const aim = AIMS.find((one) => (!s.air || one.hold !== DOWN) && meets(one));
    if (!aim) return 0;
    return B | aim.hold | (aim.slant ? (side < 0 ? LEFT : RIGHT) : 0);
  };

  const ahead = (side) => near(s).map((f) => ({ ...f, gap: (f.x - s.x) * side - WIDE[f.kind] - 5, top: f.y - HIGH[f.kind] }))
    .filter((f) => f.gap > -24 && f.gap < LOOKS_AHEAD).sort((a, b) => a.gap - b.gap);

  /** Presses what turns away an enemy ahead; 0 when nothing is near. */
  const dodge = (dir) => {
    if (!avoid || s.st >= 4) return { pad: 0 };
    const side = dir === LEFT ? -1 : 1;
    for (const f of ahead(side)) {
      const level = f.y > s.y - 20 && f.top < s.y;
      if (f.kind === KIND.rolly) {
        if (level && f.gap < 34 && f.gap > -20 && !s.air) return { pad: A, jump: true };
        continue;
      }
      if (f.kind === KIND.nibs && f.st === HELD) continue;
      const pad = f.gap > -10 ? aimAt(f, side) : 0;
      if (pad) return { pad, stay: f.gap < 30 || !(pad & dir) };
      if (f.kind === KIND.magpie) {
        if (f.gap < 44 && f.y > s.y - 40) return { pad: DOWN, stay: true };
      } else if (level && f.gap < 26 && !s.air) return { pad: A, jump: true };
    }
    return { pad: 0 };
  };

  const feetRow = () => (s.y - FIRST_LINE - BLOCK) >> 4;
  const falls = (x) => ground[s.stage].pit(x >> 4, feetRow());

  function* fire(times, extra) {
    for (let i = 0; i < times; i++) {
      for (let n = 0; n < 3; n++) yield* frame(extra | B);
      for (let n = 3; n < FIRE_EVERY; n++) yield* frame(extra);
    }
  }

  /** The first bare bed that a seed fired from here meets, with the buttons for it. */
  const bedAhead = (side) => {
    bare[s.stage] ??= ground[s.stage].beds.map((bed) => ({ ...bed, seeds: 0 }));
    for (const { hold, up, across, rise, slant } of [...AIMS, FROM_A_HOP]) {
      for (let t = 1; t < SEED_LIVES; t++) {
        const [col, row] = [(s.x + side * across * t) >> 4, (s.y - up - rise * t - FIRST_LINE - BLOCK) >> 4];
        if (ground[s.stage].solid(col, row)) break;
        const bed = bare[s.stage].find((one) => one.col === col && one.row === row);
        if (bed) return { bed, pad: B | hold | (slant ? (side < 0 ? LEFT : RIGHT) : 0) };
      }
    }
    return null;
  };

  function* sow({ bed, pad }) {
    const { beds } = s;
    bed.seeds++;
    if (pad & A) for (let i = 0; i < TAP; i++) yield* frame(A);
    yield* frame(pad);
    yield* frame(pad);
    for (let t = 0; s.air || (t < SEED_LIVES && s.beds === beds); t++) yield* frame(0);
    if (s.beds > beds || bed.seeds === SEEDS_A_BED) bare[s.stage].splice(bare[s.stage].indexOf(bed), 1);
  }

  /** Runs that way over pits and up what stands in the way, by jump, by leaves or by a bud. */
  function* travel(dir, test, limit, more, careful, plants) {
    let waits = 0;
    const end = s.frame + limit;
    const wait = { from: s.x / BLOCK, events: s.events.length };
    const side = dir === LEFT ? -1 : 1;
    let still = 0;
    let opened = 0;                  // where she stood when she last shot at a crate in the way
    while (!test(s, wait)) {
      if (s.frame >= end) stop(`it did not get there in ${limit} frames`);
      if (s.st >= DOWN_AND_OUT) {
        yield* frame(0);
        continue;
      }
      if (!s.air) {
        const col = (s.x + side * 5) >> 4;
        let high = 0;
        while (ground[s.stage].solid(col, feetRow() - 1 - high)) high++;
        const bed = plants && s.st < DOWN_AND_OUT && !ahead(side).length && bedAhead(side);
        if (bed) {
          yield* sow(bed);
          continue;
        }
        if (high > JUMPS_UP) {
          if (ground[s.stage].soft(col, feetRow() - 1)) yield* climb(dir, feetRow() - high + 1, end - s.frame);
          else yield* bud(dir, end - s.frame);
          continue;
        }
        if (plants && !high && still > 3 && opened !== s.x) {
          opened = s.x;
          still = 0;
          yield* fire(CRATE_SHOTS, 0);
          for (let i = 0; i < FULL_JUMP; i++) yield* frame(0);
          yield* fetch(end - s.frame);
          continue;
        }
        if (high || still > 3 || (falls(s.x + side * 5) && falls(s.x - side))) {
          still = 0;
          yield* jump("full", dir);
          continue;
        }
      }
      const was = s.x;
      const { pad, stay, jump: over } = dodge(dir);
      const room = ![24, 40, 56, 72].some((far) => falls(s.x + side * far));
      const comes = careful
        && ahead(side).some(({ kind, st, top }) => top < s.y && !STAY.includes(kind) && (kind !== KIND.nibs || st !== HELD));
      const stands = comes && !s.air && waits < CARE;
      waits = comes ? waits + 1 : 0;
      if (over && room) yield* go(dir, more);
      else yield* frame((stay || over || stands ? 0 : dir) | (over ? 0 : pad) | more);
      still = s.x === was && !stay && !over && !stands && !s.air ? still + 1 : 0;
    }
  }

  /** Holds these buttons and taps A, and B too when it is given a time, whatever comes. */
  function* mash(pad, everyA, everyB, test, limit) {
    const wait = { from: s.x / BLOCK, events: s.events.length, frames: 0 };
    for (let n = 0; !test(s, wait); wait.frames = ++n) {
      if (n >= limit) stop(`waited ${limit} frames for it`);
      yield* frame(pad | (n % everyA < TAP_OF_A ? A : 0) | (everyB && n % everyB < TAP_OF_B ? B : 0));
    }
  }

  /** Stands and shoots at whatever comes, until nothing is left. */
  function* hunt(limit) {
    const comes = (f) => f.kind !== KIND.clip || f.st !== HELD || Math.abs(f.x - s.x) < LOOKS_AHEAD;
    for (let n = 0; near(s).some(comes); n++) {
      if (n >= limit) stop(`something is still there after ${limit} frames`);
      const [f] = near(s).filter(comes).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x));
      const side = f.x < s.x ? -1 : 1;
      const turned = s.face === (side < 0 ? 1 : 0);
      yield* frame(turned ? aimAt(f, side) : side < 0 ? LEFT : RIGHT);
    }
  }

  /** Runs one frame that way, unless something has to be dodged. */
  function* go(dir, more = 0) {
    const { pad, stay, jump } = dodge(dir);
    if (jump) {
      for (let i = 0; i < FULL_JUMP; i++) yield* frame(dir | A);
      while (s.air && s.st < 4) yield* frame(dir);
      return;
    }
    yield* frame((stay ? 0 : dir) | pad | more);
  }

  function* until(test, limit, pad, dir = 0) {
    const wait = { from: s.x / BLOCK, events: s.events.length };
    for (let n = 0; !test(s, wait); n++) {
      if (n >= limit) stop(`waited ${limit} frames for it`);
      if (dir) yield* go(dir, pad);
      else yield* frame(pad);
    }
  }

  /** Presses Start through the title and every card, however many there are, until she can be moved. */
  function* begin(limit) {
    const waits = ["TITLE", "CARD"].map((name) => SCREENS.indexOf(name));
    const plays = ["PLAY", "ARENA"].map((name) => SCREENS.indexOf(name));
    for (let n = 0; !plays.includes(s.screen); n++) {
      if (n >= limit) stop(`play has not begun after ${limit} frames`);
      yield* frame(waits.includes(s.screen) && n % (2 * PRESS) < PRESS ? PAD.start : 0);
    }
  }

  function* release() {
    yield* frame(0);
  }

  function* jump(kind, dir) {
    const held = kind === "hop" ? TAP : kind === "full" ? FULL_JUMP : Number(kind);
    if (!held) stop('it is "jump full", "jump hop" or "jump <frames of A>"');
    for (let i = 0; i < 40 && s.air; i++) yield* frame(dir);
    if (flights) arc = { where, dir, hold: held, from: s, path: [] };
    for (let i = 0; i < held; i++) yield* frame(dir | A);
    for (let i = 0; i < 90 && s.air && s.st < DOWN_AND_OUT; i++) yield* frame(dir);
    arc = null;
  }

  /** Follows a jump or a throw from its last frame on the ground, for play.mjs to compare with data/reach.mjs. */
  function follow(before) {
    if (!arc.done && s.thrown && !before.thrown) {
      if (arc.path.length) flights.push({ ...arc, end: "bud" });
      arc = { ...arc, from: s, path: [], thrown: true };
    } else if (s.air) {
      if (!arc.path.length && !arc.thrown) arc.from = before;
      arc.path.push([s.x, s.y]);
    } else if (arc.path.length && !arc.done) {
      flights.push({ ...arc, end: s });
      arc.done = true;
    }
  }

  /** Shoots standing, hops onto the leaf, and so on up a soft wall. */
  function* climb(dir, row, limit) {
    const end = s.frame + limit;
    const more = () => {
      if (s.frame >= end) stop(`the climb took more than ${limit} frames`);
      if (s.st >= DOWN_AND_OUT) stop("she went down in the climb");
    };
    while (rowOf(s) > row + 0.01 || s.air) {
      more();
      let still = 0;
      while (still < 3 && rowOf(s) > row + 0.01) {
        const was = s.x;
        yield* frame(dir);
        more();
        still = s.x === was && !s.air ? still + 1 : 0;
      }
      if (rowOf(s) <= row + 0.01 && !s.air) break;
      const feet = s.y;
      const leaves = s.leaves;
      yield* frame(dir | B);
      yield* frame(dir | B);
      for (let i = 0; i < 24 && s.leaves === leaves; i++) yield* frame(dir);
      for (let i = 0; i < 4; i++) yield* frame(dir);
      for (let i = 0; i < FULL_JUMP; i++) yield* frame(dir | A);
      for (let i = 0; i < 80 && s.air; i++) yield* frame(dir);
      more();
      if (s.y >= feet) for (let i = 0; i < 6; i++) yield* frame(0);
    }
  }

  /** Goes to the pickup that lies there, over a block or up a wall that a jump can reach. */
  function* fetch(limit) {
    const end = s.frame + limit;
    for (let still = 0; s.picks.length;) {
      if (s.frame >= end) stop(`it did not reach the pickup in ${limit} frames`);
      const pick = s.picks[0];
      const [gap, was] = [pick.x - s.x, s.x];
      const dir = Math.abs(gap) < 6 ? 0 : gap < 0 ? LEFT : RIGHT;
      if (still > 3 || (!dir && pick.y < s.y - 20)) {
        still = 0;
        yield* jump("full", dir);
        continue;
      }
      yield* go(dir);
      still = s.x === was && dir ? still + 1 : 0;
    }
  }

  /** Jumps, shoots down at the peak and lands on the bud. dir: where to steer when she is thrown. */
  function* bud(dir, limit) {
    const end = s.frame + limit;
    for (let i = 0; i < PEAK_AFTER; i++) yield* frame(A);
    yield* frame(A | DOWN | B);
    yield* frame(A | DOWN | B);
    while (!s.thrown) {
      if (s.frame >= end) stop(`no bud threw her in ${limit} frames`);
      yield* frame(0);
    }
    if (dir) while (s.air && s.st < 4) yield* frame(dir);
  }

  /** Runs up to the nearest bud that grows already and lets it throw her, until she stands in that row or higher. */
  function* spring(dir, row, limit) {
    const end = s.frame + limit;
    const side = dir === LEFT ? -1 : 1;
    const back = dir === LEFT ? RIGHT : LEFT;
    let runs = false;
    let still = 0;
    let tries = 0;
    while (s.air || rowOf(s) > row + 0.01) {
      if (s.frame >= end) stop(`no bud brought her up in ${limit} frames`);
      const gaps = s.plants.flatMap((on, i) => ((on & WHAT_GROWS) >= BUD ? [(s.plantCols[i] * BLOCK + BLOCK / 2 - s.x) * side] : []));
      if (!gaps.length && !s.air) stop("there is no bud");
      const gap = gaps.sort((a, b) => Math.abs(a) - Math.abs(b))[0];
      if (s.air) {
        const wide = tries % 2 || rowOf(s) < row;   // every second time straight up first: a shelf may hang over the bud
        yield* frame(s.thrown ? (wide ? dir : 0) : gap > -3 ? dir : 0);
        runs = false;
        still = 0;
        continue;
      }
      if (runs && gap < HOP_ACROSS) {
        tries++;
        for (let i = 0; i < TAP; i++) yield* frame(dir | A);
        continue;
      }
      const was = s.x;
      yield* go(runs ? dir : back);
      still = s.x === was ? still + 1 : 0;
      runs ||= gap > RUN_UP || still > 3;
    }
  }

  /** Old Flatfoot: waits on the far side, is thrown onto the deck from a bud as it comes, and turns to the seat. */
  function* board(limit) {
    const end = s.frame + limit;
    const more = () => {
      if (s.frame >= end) stop(`she was not on the deck after ${limit} frames`);
      if (s.st >= DOWN_AND_OUT) stop("she went down");
    };
    most = Math.max(most, s.bossHp);
    while (!s.onBand) {
      more();
      const middle = s.bossX + s.bossWide / 2;
      const toward = middle > s.x ? RIGHT : LEFT;
      const place = toward === RIGHT ? ARENA_LEFT : ARENA_RIGHT;
      const gap = NUMBERS["boss-gap"](s);
      const was = s.bossX;
      const window = s.bossHp > most / 2 ? 100 : 140;
      if (Math.abs(s.x - place) > 3) {
        yield* frame(s.x < place ? RIGHT : LEFT);
        continue;
      }
      yield* frame(0);
      const comes = toward === RIGHT ? s.bossX < was : s.bossX > was;
      if (s.boss !== MOVES || !comes || gap > window || gap < window - 28) continue;
      yield* bud(toward, end - s.frame);
      while (s.air && !s.onBand && s.st < 4) yield* frame(toward);
    }
    const seat = s.bossX + s.bossWide / 2 > s.x ? RIGHT : LEFT;
    if (s.face !== (seat === LEFT ? 1 : 0)) yield* frame(seat);
  }

  /** The Bellows Kite. She ducks under the top leaf while pegs fall, and stands on it when the rope is slack. */
  function* winch(limit, line) {
    const end = s.frame + limit;
    while (s.boss !== FALLEN) {
      if (s.frame >= end) stop(`the winch held for ${limit} frames`);
      if (s.st >= DOWN_AND_OUT) stop("she went down");
      const [dir, wall] = s.x < MOUND ? [RIGHT, 6] : [LEFT, 9];
      const roof = () => s.plants.some((on, i) => on && s.plantCols[i] === wall && s.plantRows[i] === 2);
      const row = rowOf(s);
      if (s.air || s.st === HURT) yield* frame(0);
      else if (row < 3) yield* frame(dir === RIGHT ? LEFT : RIGHT);
      else if (row === 3) yield* s.boss === SLACK ? frame(B) : run({ words: ["drop"], line });
      else if (row > 4) yield* climb(dir, 4, end - s.frame);
      else if (!roof()) {
        yield* run({ words: ["shoot", "1"], line });
        for (let i = 0; i < 12 && !roof(); i++) yield* frame(0);
      } else if (s.boss === SLACK) {
        yield* release();
        yield* jump("8", 0);
      } else yield* frame(DOWN);
    }
  }

  /** The Baron's carriage: lets it pass over her in a drain, then climbs its back to the canopy. */
  function* saddle(limit) {
    const end = s.frame + limit;
    const mowsLeft = () => s.foes[BLADES].x < s.bossX + s.bossWide / 2;
    const gap = () => (mowsLeft() ? s.x - s.bossX - s.bossWide : s.bossX - s.x);
    while (!s.onBand || s.y !== CANOPY) {
      if (s.frame >= end) stop(`she was not on the canopy after ${limit} frames`);
      if (s.st >= DOWN_AND_OUT) stop("she went down");
      const dir = mowsLeft() ? LEFT : RIGHT;
      if (s.air || s.st === HURT) yield* frame(s.st === HURT ? 0 : dir);
      else if (!s.onBand && gap() < 5) {
        const drain = DRAINS.reduce((a, b) => (Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a));
        yield* frame(Math.abs(drain - s.x) > 6 ? (drain < s.x ? LEFT : RIGHT) : DOWN);
      } else if (s.y > LAWN) yield* jump("8", dir);
      else if (!s.onBand && gap() > 10) yield* frame(dir);
      else if (s.y === CANOPY + BLOCK) yield* jump("8", dir);
      else {
        const { leaves } = s;
        for (let i = 0; i < TAP; i++) yield* frame(dir | B);
        for (let i = 0; i < 24 && s.leaves === leaves; i++) yield* frame(dir);
        for (let i = 0; i < 4; i++) yield* frame(dir);
        yield* jump("8", dir);
      }
    }
    yield* frame(s.bossX + s.bossWide / 2 > s.x ? RIGHT : LEFT);
  }

  /** The Baron on foot: plants a bud in a crack between them and lets him walk onto it. Without one she makes one with
      a seed that he knocks back, or jumps over him. With a condition she spares him while he is out of breath. */
  function* mallet(limit, condition) {
    const end = s.frame + limit;
    const done = condition ?? (() => s.boss === FALLEN);
    const him = () => s.foes[SEATS].x;
    const middle = (col) => col * BLOCK + BLOCK / 2;
    const walk = (dir) => (DRAINS.some((x) => Math.abs(x - s.x - (dir === LEFT ? -8 : 8)) < 16) ? jump("16", dir) : frame(dir));
    let shots = 0;
    let was = him();
    while (!done(s)) {
      if (s.frame >= end) stop(`he held out for ${limit} frames`);
      if (s.boss === FALLEN) stop("he was beaten before that");
      if (s.st >= DOWN_AND_OUT) stop("she went down");
      const side = him() < s.x ? -1 : 1;
      const [dir, back] = side < 0 ? [LEFT, RIGHT] : [RIGHT, LEFT];
      const gap = Math.abs(him() - s.x);
      const buds = s.plants.flatMap((on, i) => (on & ON_SPRITES && s.plantRows[i] === 5 ? [middle(s.plantCols[i])] : []));
      const bud = buds.find((x) => (x - s.x) * side > 4 && (him() - x) * side > -8);
      const [crack] = [...cracked].map(middle).filter((x) => x > 64 && x < 192 && (him() - x) * side > 44 + Math.abs(x - s.x) * 0.7 && !buds.includes(x))
        .sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x));
      const room = side < 0 ? s.x < 184 : s.x > 72;
      const turned = s.face === (side < 0 ? 1 : 0);
      const comes = (him() - was) * side < 0;
      was = him();
      if (s.boss !== GUARDS) shots = 0;
      if (s.air || s.st === HURT) yield* frame(buds.some((x) => Math.abs(x - s.x) < 14) ? back : 0);
      else if (condition && s.boss === TIRED && (bud || !crack)) yield* frame(0);
      else if (s.boss !== GUARDS && (s.boss !== TIRED || bud || !crack)) yield* frame(turned && gap < REACH ? ((s.frame - end) & 4 ? B : 0) : dir);
      else if (s.y > LAWN) {         // he jumps over the drain and her
        const inward = s.x < MIDDLE ? RIGHT : LEFT;
        yield* gap < (dir === inward ? 90 : 30) ? frame(0) : jump("8", inward);
      } else if ((s.x < DRAINS[0] - 16 || s.x > DRAINS[2] + 16) && gap < 130) yield* frame(s.x < MIDDLE ? RIGHT : LEFT);
      else if (bud) yield* Math.abs(bud - s.x) < 34 && room ? walk(back) : frame(turned ? 0 : dir);
      else if (crack) {
        if (Math.abs(crack - s.x) > 4) yield* walk(crack < s.x ? LEFT : RIGHT);
        else if (s.vx) yield* frame(0);
        else {
          for (let i = 0; i < PEAK_AFTER; i++) yield* frame(A);
          for (let i = 0; i < 2; i++) yield* frame(A | DOWN | B);
          for (let i = 0; i < 60 && s.air && s.st !== HURT; i++) yield* frame(back);
        }
      } else if (gap < 44 && comes) {
        if (s.foes[SEATS].y < LAWN) yield* frame(back);
        else for (let i = 0; i < 60 && (i < 2 || s.air) && s.st !== HURT; i++) {
          const over = i > 8 && i % 2 && Math.abs(him() - s.x) < 10;
          const away = s.boss === GUARDS ? dir : him() < s.x ? RIGHT : LEFT;
          yield* frame(away | (i < FULL_JUMP ? A : 0) | (over ? DOWN | B : 0));
        }
      } else if (gap < 100 && room) yield* walk(back);
      else if (!turned) yield* frame(dir);
      else if (gap > 76 && shots < 2) {
        shots++;
        yield* fire(1, 0);
      } else yield* frame(0);
    }
  }

  function* run({ words, line }) {
    where = `${file} line ${line}`;
    const at = words.indexOf("limit");
    const limit = at < 0 ? null : Number(words[at + 1]);
    const given = at < 0 ? words : words.slice(0, at);
    const [word, ...rest] = given;
    const need = () => limit ?? stop(`"${word}" needs a limit`);
    switch (word) {
      case "begin":
        yield* begin(limit ?? BEGINS_IN);
        return;
      case "until":
        yield* until(condition(rest, where), need(), 0);
        return;
      case "wait":
        for (let i = 0; i < Number(rest[0]); i++) yield* frame(0);
        return;
      case "look": {
        const [area, , least, , frames, , buttons] = rest;
        views = { area: area.split(",").map(Number), least: Number(least) };
        for (let i = 0; i < Number(frames); i++) yield* frame(buttons ? padOf(buttons, where) : 0);
        views = null;
        return;
      }
      case "press":
        for (let i = 0; i < PRESS; i++) yield* frame(padOf(rest[0], where));
        for (let i = 0; i < PRESS; i++) yield* release();
        return;
      case "hold": {
        const pad = padOf(rest[0], where);
        if (rest[1] === "for") for (let i = 0; i < Number(rest[2]); i++) yield* frame(pad);
        else {
          const test = condition(rest.slice(2), where);
          yield* until(rest[1] === "while" ? (st, w) => !test(st, w) : test, need(), pad);
        }
        return;
      }
      case "left":
      case "right": {
        const [extra, from] = rest[0]?.startsWith("+") ? [padOf(rest[0].slice(1), where), 1] : [0, 0];
        if (rest[from] !== "until") stop(`"${word}" needs "until"`);
        yield* until(condition(rest.slice(from + 1), where), need(), extra, PAD[word]);
        return;
      }
      case "travel": {
        const [extra, next] = rest[1]?.startsWith("+") ? [padOf(rest[1].slice(1), where), 2] : [0, 1];
        const plants = rest[next] === "planting";
        const careful = plants || rest[next] === "carefully";
        const from = careful ? next + 1 : next;
        if (rest[from] !== "until") stop('it is "travel right until ...", "travel right carefully until ..." or "travel right planting until ..."');
        yield* travel(PAD[rest[0]], condition(rest.slice(from + 1), where), need(), extra, careful, plants);
        return;
      }
      case "mash": {
        const every = {};
        let from = 1;
        for (; rest[from + 1] === "every"; from += 3) every[rest[from]] = Number(rest[from + 2]);
        if (!every.a) stop('it is "mash right+b a every 40 until ..." or "mash right a every 40 b every 12 for 900"');
        const [test, most] = rest[from] === "for" ? [(_, wait) => wait.frames >= Number(rest[from + 1]), Infinity] : [condition(rest.slice(from + 1), where), need()];
        yield* mash(padOf(rest[0], where), every.a, every.b, test, most);
        return;
      }
      case "jump":
        yield* jump(rest[0], rest[1] ? PAD[rest[1]] : 0);
        return;
      case "shoot": {
        yield* fire(Number(rest[0]), rest[1] ? padOf(rest[1], where) : 0);
        return;
      }
      case "drop":
        yield* frame(DOWN);
        yield* frame(DOWN);
        yield* frame(DOWN | A);
        yield* frame(DOWN | A);
        yield* release();
        return;
      case "climb": {
        if (rest[1] !== "to" || rest[2] !== "row") stop('it is "climb right to row n"');
        yield* climb(PAD[rest[0]], Number(rest[3]), need());
        return;
      }
      case "bud":
        yield* bud(rest[0] ? PAD[rest[0]] : 0, need());
        return;
      case "spring": {
        if (rest[1] !== "to" || rest[2] !== "row") stop('it is "spring right to row n"');
        yield* spring(PAD[rest[0]], Number(rest[3]), need());
        return;
      }
      case "board":
        yield* board(need());
        return;
      case "winch":
        yield* winch(need(), line);
        return;
      case "saddle":
        yield* saddle(need());
        return;
      case "mallet":
        yield* mallet(need(), rest[0] === "until" ? condition(rest.slice(1), where) : null);
        return;
      case "hunt":
        yield* hunt(need());
        return;
      case "fetch":
        yield* fetch(need());
        return;
      case "avoid":
        avoid = rest[0] !== "off";
        return;
      case "expect": {
        const test = condition(rest, where);
        if (!test(s, { from: 0, events: 0 })) stop(`"${rest.join(" ")}" is not so`);
        return;
      }
      case "shot":
        [shot] = rest;
        yield* release();
        return;
      default:
        stop(`"${word}" is not a word of these scripts`);
    }
  }

  for (const step of steps) yield* run(step);
  if (shot) yield* release();
}
