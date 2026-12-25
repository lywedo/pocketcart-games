// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The scripted player of SPEC.md section 9.2. test/play.mjs sends this text into the PocketCart page, together with
// distances() and its constants from art/make-levels.mjs, so it can import nothing and use nothing of Node.

/* global CELLS, NO_WAY, G, STEP, inside, distances, KINDS */

const TICK = 2;
const THINK = 12;
const AHEAD = 48;
const FAR_AHEAD = 600;
const WORTH_BUILDING = 10;
const PLAN_EVERY = 120;
const TASK_LIMIT = 300;
const LAST_EVENTS = 16;
const CLOSE = 19;
const CELL = 16;
const TOP = 32;
const HALF_CELL = 8;
const POT_FRAMES = CELL / 1.25;
const EMBER_SPEED = 4;
const EMBERS = 2;
const POT_HALF = 6;
const LANE_SLACK = 5;
const CHIPS = 2;
const JARS = 3;
const MOVERS = 12;
const FIRST_FOE = 2;
const SHOTS = 8;
const FIRST_SEED = 4;
const WAYS = ["right", "down", "left", "up"];
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const NOWHERE = 4;

const ST = { TITLE: 0, MARK: 1, CARD: 2, PLAY: 3, PAUSE: 4, RESULT: 5, LOST: 6, END: 7 };
const MS = { OFF: 0, ENTER: 1, WALK: 2, CHEW: 3, WAIT: 4, DASH: 5, HOP: 6, FLY: 7, BEATEN: 8 };
const MF = { JAR: 0x10, GOLD: 0x40 };
const J = { HOME: 0, CARRIED: 1, LOOSE: 2, FLYING: 3, ON_LID: 4, LOST: 5 };
const SF_BACK = 4;
const CS = { AWAY: 0, LOOK: 1, MARK: 2, REACH: 3, HOLD: 4, JERK: 5, LEAVE: 6 };
const FIGHT_TAIL = 2;
const FAR_FROM_JARS = 4;
const STEAM = 6;
const POT_EMBERS = 3;
const MARK_BOXES = 4;
const MARK_SYMBOLS = 8;
const EV = {
  TITLE: 0x01, START: 0x02, WIN: 0x03, LOSE: 0x04, WAVE: 0x10, STAGE: 0x11, TAKEN: 0x12, GONE: 0x13, BACK: 0x14, BROKEN: 0x15, MENDED: 0x16, RETURN: 0x1a, WAKE: 0x1b,
};
const RANGE = 24;
const CRICKET = KINDS.indexOf("C");
const MOTH = KINDS.indexOf("O");
const SHELLBACK = KINDS.indexOf("S");

/** The one score table. Every choice, with or without baking, is judged by it. */
const SCORE = { home: 1000, out: 500, carriedStep: 30, chip: 400, damage: 60, nearest: 1 };

const midX = (cell) => (cell & 15) * CELL + HALF_CELL;
const midY = (cell) => (cell >> 4) * CELL + TOP + HALF_CELL;
const cellOf = (x, y) => (((y - TOP) >> 4) << 4) | (x >> 4);
const apart = (a, b) => Math.abs((a >> 4) - (b >> 4)) + Math.abs((a & 15) - (b & 15));
const EMBER_PASSES = new Set([G.FLOOR, G.RIGHT, G.DOWN, G.LEFT, G.UP, G.VENT, G.SHARDS]);
const POT_ROLLS = EMBER_PASSES;
const STREAMS = [G.RIGHT, G.DOWN, G.LEFT, G.UP];
const WALLS = new Set([G.WET, G.BAKED, G.CRACKED]);
const OPENED = new Set([G.FLOOR, G.SHARDS]);
const LETTER = { ant: "A", beetle: "B", cricket: "C", moth: "O", mouse: "M", shellback: "S", frog: "F", pincer: "K" };
const pixels = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

class Player {
  constructor(bench, game, options) {
    this.bench = bench;
    this.game = game;
    this.options = options;
    this.steps = [];
    this.events = [];
    this.cues = [];
    this.effects = [];
    this.box = null;
    this.frames = 0;
    this.real = true;
    this.maps = new Map();
    this.said = [];
    this.pictures = [];
    this.nextPicture = 0;
    this.atShell = false;
  }

  // Playing and reading

  read() {
    const { at } = this.game;
    const ram = Uint8Array.from(this.bench.ram());
    const list = (name) => ram.subarray(at[name]);
    const one = (name) => ram[at[name]];
    const [kind, x, y, dir, speed, hp, state, timer, flags, next] = ["kind", "x", "y", "dir", "speed", "hp", "state", "timer", "flags", "next"]
      .map((n) => list(`_m_${n}`));
    const mover = (i) => ({
      i, kind: kind[i], x: x[i], y: y[i], dir: dir[i], speed: speed[i], hp: hp[i], state: state[i], timer: timer[i], flags: flags[i],
      next: next[i], cell: cellOf(x[i], Math.max(TOP, y[i])),
    });
    const foes = [];
    for (let i = FIRST_FOE; i < MOVERS; i++) if (state[i] !== MS.OFF && state[i] !== MS.BEATEN) foes.push(mover(i));
    const jars = Array.from({ length: JARS }, (_, j) => ({
      j, state: list("_j_state")[j], x: list("_j_x")[j], y: list("_j_y")[j], who: list("_j_who")[j], home: list("_j_cell")[j], awake: list("_j_awake")[j],
    }));
    for (const jar of jars) jar.cell = cellOf(jar.x, Math.max(TOP, jar.y));
    for (const jar of jars) if (jar.state === J.CARRIED) for (const foe of foes) if (foe.i === jar.who) foe.jar = jar;
    const seeds = [];
    const flying = [];
    let turned = 0;
    for (let i = 0; i < SHOTS; i++) {
      if (!list("_s_on")[i]) continue;
      const shot = { i, x: list("_s_x")[i], y: list("_s_y")[i], dir: list("_s_dir")[i] };
      if (i < FIRST_SEED) flying.push(shot);
      else if (list("_s_flags")[i] & SF_BACK) turned++;
      else seeds.push(shot);
    }
    this.now = {
      cat: this.readCat(ram), state: one("_state"), stage: one("_stage"), wave: one("_wave"), lumps: one("_lumps"), chips: one("_chips"), mends: one("_mends"),
      pot: mover(0), foes, jars, seeds, flying, embers: flying.length, turned,
      goals: Array.from(list("_goal_cell").subarray(0, one("_goal_n"))),
    };
    this.past.push(this.now);
    if (this.past.length > this.options.delay / TICK + 1) this.past.shift();
    const { foes: seenFoes, jars: seenJars, seeds: seenSeeds, cat: seenCat } = this.past[0];
    this.s = { ...this.now, foes: seenFoes, jars: seenJars, seeds: seenSeeds, cat: seenCat };
    this.readLog(one("_log_n"), list("_log_cell"), list("_log_ground"));
    this.countDamage(hp, state);
    if (this.now.chips < this.chips) this.hits++;
    this.chips = this.now.chips;
    return this.s;
  }

  /** The Cat's target is not in main memory, so its box comes from the corner sprites that a person sees too. */
  readCat(ram) {
    const { at } = this.game;
    const fight = ram[at._cat_fight];
    if (!fight) return null;
    const state = ram[at._cat_state];
    if (state !== this.catWas && [CS.AWAY, CS.LOOK, CS.MARK].includes(state)) this.box = null;
    if (state === CS.MARK) this.box ??= this.marked(fight);
    this.catWas = state;
    const [x0, x1, y0, y1] = ["_cover_x0", "_cover_x1", "_cover_y0", "_cover_y1"].map((name) => ram[at[name]]);
    return { fight, state, box: this.box, cover: ram[at._cover_on] ? { x0, x1, y0, y1 } : null, left: ram[at._cat_left] };
  }

  marked(fight) {
    const oam = this.bench.oam();
    const spots = [];
    for (let i = 0; i < oam.length; i += 4) if (oam[i + 1] === this.game.markTile && oam[i] < 240) spots.push([oam[i + 3], oam[i] + 1]);
    if (spots.length < 2) return null;
    const [xs, ys] = [spots.map(([x]) => x), spots.map(([, y]) => y)];
    const box = { x0: Math.min(...xs) >> 4, x1: Math.max(...xs) >> 4, y0: (Math.min(...ys) - TOP) >> 4, y1: (Math.max(...ys) - TOP) >> 4 };
    const [wide, high] = fight === FIGHT_TAIL ? [14, 2] : [3, 3];
    return box.x1 - box.x0 === wide - 1 && box.y1 - box.y0 === high - 1 ? box : null;
  }

  readLog(n, cells, grounds) {
    let left = (n - this.logged) & 255;
    if (left > 8) throw new Error(`${left} changes of ground in ${TICK} frames; the log holds 8`);
    for (; left; left--) {
      const at = (n - left) & 7;
      if (this.ground[cells[at]] === G.WET && grounds[at] === G.BAKED) this.bakes++;
      this.ground[cells[at]] = grounds[at];
    }
    this.logged = n;
  }

  countDamage(hp, state) {
    for (let i = FIRST_FOE; i < MOVERS; i++) {
      const alive = state[i] !== MS.OFF && state[i] !== MS.BEATEN;
      if (state[i] === MS.BEATEN && this.health[i]) this.damage += this.health[i];
      else if (alive && hp[i] < this.health[i]) this.damage += this.health[i] - hp[i];
      this.health[i] = alive ? hp[i] : 0;
    }
  }

  tick(buttons) {
    this.bench.hold(buttons);
    this.bench.run(TICK);
    this.last = buttons;
    this.clock += TICK;
    if (this.real) {
      this.note(buttons, TICK);
      this.keep();
    }
    return this.read();
  }

  note(buttons, frames) {
    this.frames += frames;
    const key = buttons.join("+");
    const last = this.steps.at(-1);
    if (last && last.key === key && !last.shot) last.frames += frames;
    else this.steps.push({ key, frames, hold: buttons });
  }

  plain(buttons, frames) {
    this.bench.hold(buttons);
    this.bench.run(frames);
    this.note(buttons, frames);
    this.keep();
  }

  peek(name) {
    return this.bench.ram(this.game.at[name], 1)[0];
  }

  mark() {
    const { ground, logged, health, damage, hits, chips, bakes, last, clock, fired, s, now, past, box, catWas } = this;
    return { save: this.bench.save(), ground: ground.slice(), logged, health: health.slice(), damage, hits, chips, bakes, last, clock, fired, s, now, box, catWas, past: past.slice() };
  }

  signals() {
    return { events: this.bench.events(), cues: this.bench.haptics(), effects: this.bench.fx?.() ?? [] };
  }

  keep() {
    const { events, cues, effects } = this.signals();
    this.events.push(...events);
    this.cues.push(...cues);
    this.effects.push(...effects);
  }

  back(mark) {
    this.bench.load(mark.save);
    this.signals();
    const { save, ground, health, past, ...rest } = mark;
    Object.assign(this, rest, { ground: ground.slice(), health: health.slice(), past: past.slice() });
  }

  // Maps

  mapOf(goals, ground = this.ground) {
    const key = `${goals.join()}|${ground.join("")}`;
    let map = this.maps.get(key);
    if (!map) {
      map = distances(ground, goals, this.game.stepCost).map;
      if (this.maps.size > 400) this.maps.clear();
      this.maps.set(key, map);
    }
    return map;
  }

  home(ground) {
    return this.mapOf(this.s.goals, ground);
  }

  exit(ground) {
    return this.mapOf(this.stage.gates, ground);
  }

  /** Steps of the pot to every cell, dearer beside enemies. from: the way back to the cell before. */
  potWays() {
    const { pot, foes } = this.s;
    const near = new Map();
    for (const foe of foes) {
      for (const cell of [foe.cell, foe.next]) {
        near.set(cell, 8);
        for (const d of STEP) if (!near.has(cell + d)) near.set(cell + d, 3);
      }
    }
    const box = this.falling();
    if (box) for (let cell = 0; cell < CELLS; cell++) if (inside(cell) && this.within(box, cell)) near.set(cell, 12);
    const cost = new Float64Array(CELLS).fill(Infinity);
    const from = new Int16Array(CELLS).fill(-1);
    const open = [pot.cell];
    cost[pot.cell] = 0;
    while (open.length) {
      let k = 0;
      for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[k]]) k = i;
      const cell = open.splice(k, 1)[0];
      for (const d of STEP) {
        const to = cell + d;
        if (!inside(to) || !POT_ROLLS.has(this.ground[to])) continue;
        const sum = cost[cell] + 1 + (near.get(to) ?? 0) + (this.ground[to] === G.VENT ? STEAM : 0);
        if (sum >= cost[to]) continue;
        if (cost[to] === Infinity) open.push(to);
        cost[to] = sum;
        from[to] = cell;
      }
    }
    return { cost, from };
  }

  speedOf(foe) {
    return (foe.speed / 16) * (foe.jar ? 0.5 : 1);
  }

  path(foe) {
    const out = [];
    const map = foe.jar ? this.exit() : this.home();
    const pace = CELL / Math.max(0.05, this.speedOf(foe));
    const flies = foe.kind === MOTH;
    let cell = inside(foe.next) ? foe.next : foe.cell;
    if (!inside(cell)) return out;
    let time = (Math.abs(midX(cell) - foe.x) + Math.abs(midY(cell) - foe.y)) / CELL * pace + (foe.state === MS.CHEW ? foe.timer : 0) + (foe.state === MS.ENTER ? foe.timer : 0);
    let dir = foe.dir;
    out.push({ cell, time });
    const goal = flies ? (foe.jar ? this.stage.gates : this.s.goals).reduce((a, b) => (apart(cell, b) < apart(cell, a) ? b : a), foe.jar ? this.stage.gates[0] : this.s.goals[0]) : 0;
    for (let n = 0; n < 14; n++) {
      let best = -1;
      let low = flies ? apart(cell, goal) : map[cell];
      STEP.forEach((d, i) => {
        const to = cell + d;
        if (!inside(to)) return;
        const v = flies ? apart(to, goal) : map[to];
        if (v < low || (v === low && best >= 0 && i === dir)) [low, best] = [v, i];
      });
      if (best < 0) break;
      dir = best;
      cell += STEP[best];
      if (!flies && map[cell] === 0) break;
      if (flies && cell === goal) break;
      const kind = this.game.foes[foe.kind];
      const chew = flies ? 0 : { [G.WET]: kind.wet, [G.BAKED]: kind.baked, [G.CRACKED]: kind.cracked, [G.POT]: kind.wet }[this.ground[cell]] ?? 0;
      time += pace + chew;
      out.push({ cell, time });
    }
    return out;
  }

  // Shooting

  wallAhead(cell, dir) {
    for (let n = 1; ; n++) {
      const to = cell + STEP[dir] * n;
      if (!inside(to) || !EMBER_PASSES.has(this.ground[to])) return { cell: to, n };
    }
  }

  aim() {
    const { pot, foes } = this.s;
    let best = null;
    for (let dir = 0; dir < 4; dir++) {
      const wall = this.wallAhead(pot.cell, dir);
      const room = Math.abs(DX[dir] ? midX(wall.cell) - pot.x : midY(wall.cell) - pot.y) - HALF_CELL;
      if (!this.options.bake && this.ground[wall.cell] === G.WET && wall.n < 3) continue;
      for (const foe of foes) {
        if (foe.state === MS.ENTER) continue;
        const half = this.game.foes[foe.kind].half;
        let ahead = (foe.x - pot.x) * DX[dir] + (foe.y - pot.y) * DY[dir];
        let side = DX[dir] ? foe.y - pot.y : foe.x - pot.x;
        if (ahead < 4 || ahead - half > room) continue;
        const moves = foe.state === MS.WALK || foe.state === MS.FLY || foe.state === MS.DASH;
        const speed = moves && foe.dir < NOWHERE ? this.speedOf(foe) : 0;
        const along = speed * ((DX[foe.dir] ?? 0) * DX[dir] + (DY[foe.dir] ?? 0) * DY[dir]);
        const flight = Math.max(0, ahead - half) / Math.max(1, EMBER_SPEED - along) + TICK;
        side += flight * speed * (DX[dir] ? DY[foe.dir] ?? 0 : DX[foe.dir] ?? 0);
        if (Math.abs(side) > half) continue;
        if (foe.kind === SHELLBACK && ((foe.dir ^ 2) === dir) === this.atShell) continue;
        const worth = (foe.jar ? 100 : 0) - flight - (dir === pot.dir ? 0 : 2);
        if (!best || worth > best.worth) best = { dir, foe, worth, ahead };
      }
    }
    return best;
  }

  post(foe, ways) {
    const path = this.path(foe);
    let best = null;
    for (const { cell, time } of path) {
      for (let dir = 0; dir < 4; dir++) {
        if (foe.kind === SHELLBACK && ((foe.dir ^ 2) === dir) === this.atShell) continue;
        for (let n = 1; n < 9; n++) {
          const stand = cell - STEP[dir] * n;
          if (!inside(stand) || !EMBER_PASSES.has(this.ground[stand])) break;
          const ready = ways.cost[stand] * POT_FRAMES;
          const late = ready - time - POT_FRAMES / 2;
          if (late > 0) continue;
          const hit = Math.max(time, ready) + (n * CELL) / EMBER_SPEED + (n < 2 ? 60 : n < 3 ? 15 : 0);
          if (!best || hit < best.hit) best = { stand, dir, hit, meet: cell };
        }
      }
    }
    return best;
  }

  // Moving

  steer(to, ways) {
    const { pot } = this.s;
    if (to === pot.cell) {
      const [dx, dy] = [midX(to) - pot.x, midY(to) - pot.y];
      if (Math.abs(dx) > 3) return [dx > 0 ? "right" : "left"];
      if (Math.abs(dy) > 3) return [dy > 0 ? "down" : "up"];
      return [];
    }
    if (!(ways.cost[to] < Infinity)) return [];
    let cell = to;
    while (ways.from[cell] !== pot.cell) cell = ways.from[cell];
    const dir = STEP.indexOf(cell - pot.cell);
    const off = DX[dir] ? midY(pot.cell) - pot.y : midX(pot.cell) - pot.x;
    if (Math.abs(off) > LANE_SLACK) return [DX[dir] ? (off > 0 ? "down" : "up") : off > 0 ? "right" : "left"];
    return [WAYS[dir]];
  }

  face(dir, extra) {
    const turned = this.s.pot.dir === dir;
    return [...(turned ? [] : [WAYS[dir]]), ...extra];
  }

  fresh(button) {
    return !this.last.includes(button);
  }

  // Policies: each gives the buttons of the next two frames, or null when it has nothing to do.

  shoot() {
    const aim = this.aim();
    if (!aim) return null;
    const { pause } = this.options;
    if (pause && this.clock - this.fired < pause) return this.face(aim.dir, []);
    if (pause && this.s.embers < EMBERS) this.fired = this.clock;
    return this.face(aim.dir, this.s.embers < EMBERS ? ["b"] : []);
  }

  hunt(i) {
    const foe = this.s.foes.find((f) => f.i === i);
    if (!foe) return null;
    const now = this.shoot();
    if (now) return now;
    const ways = this.potWays();
    const post = this.post(foe, ways);
    if (post) {
      if (post.stand !== this.s.pot.cell) return this.steer(post.stand, ways);
      const centred = this.steer(post.stand, ways);
      return centred.length ? centred : this.face(post.dir, []);
    }
    const near = this.path(foe).map(({ cell }) => cell).filter((cell) => ways.cost[cell] < Infinity).sort((a, b) => ways.cost[a] - ways.cost[b])[0];
    return near === undefined ? [] : this.steer(near, ways);
  }

  fetch(j) {
    const jar = this.s.jars[j];
    if (jar.state !== J.LOOSE) return null;
    const ways = this.potWays();
    const at = [jar.cell, ...STEP.map((d) => jar.cell + d)].find((cell) => inside(cell) && ways.cost[cell] < Infinity);
    return at === undefined ? null : this.shoot() ?? this.steer(at, ways);
  }

  urgent() {
    return this.s.foes.map((foe) => {
      const path = this.path(foe);
      const time = path.at(-1)?.time ?? 999;
      return { foe, near: time, time: foe.jar ? time - 1000 : foe.kind === CRICKET ? time + 200 : time };
    }).filter(({ foe, near }) => foe.jar || near <= (this.options.notice ?? Infinity)).sort((a, b) => a.time - b.time);
  }

  guard() {
    const coming = this.coming()[0];
    if (!coming) return [];
    const ways = this.potWays();
    const gate = this.stage.gates[coming.gate - 1];
    const dir = this.gateWay(gate);
    const foe = { kind: coming.kind, x: midX(gate), y: midY(gate), cell: gate, next: gate, dir, speed: this.game.foes[coming.kind].speed, state: MS.WALK, timer: 0, flags: 0 };
    const path = this.path(foe).map(({ cell }) => cell);
    let best = null;
    for (const cell of path.slice(1, 7)) {
      for (let d = 0; d < 4; d++) {
        for (let n = 2; n < 7; n++) {
          const stand = cell - STEP[d] * n;
          if (!inside(stand) || !EMBER_PASSES.has(this.ground[stand])) break;
          const worth = ways.cost[stand] + Math.min(...this.s.goals.map((goal) => apart(goal, stand))) + (path.includes(stand) ? 0 : 1);
          if (!best || worth < best.worth) best = { stand, dir: d, worth };
        }
      }
    }
    if (!best) return [];
    const go = this.steer(best.stand, ways);
    return go.length ? go : this.face(best.dir, []);
  }

  gateWay(gate) {
    if ((gate & 15) === 1) return 0;
    if ((gate & 15) === 14) return 2;
    return gate < CELL ? 1 : 3;
  }

  coming() {
    const left = [];
    let wave = 0;
    let n = 0;
    for (const entry of this.stage.waves) {
      if (wave === this.s.wave ? n >= this.entered() : wave > this.s.wave) left.push({ ...entry, wave });
      n++;
      if (entry.last) {
        wave++;
        n = 0;
      }
    }
    return left;
  }

  entered() {
    return this.s.wave === this.seenWave ? this.seen : 0;
  }

  flee() {
    const { pot, foes, seeds } = this.s;
    if (pot.flags & MF.GOLD) return null;
    const coming = seeds.find((seed) => {
      const ahead = (pot.x - seed.x) * DX[seed.dir] + (pot.y - seed.y) * DY[seed.dir];
      const side = Math.abs(DX[seed.dir] ? pot.y - seed.y : pot.x - seed.x);
      return ahead > 0 && ahead < 100 && side < 12;
    });
    const close = foes.filter((foe) => Math.abs(foe.x - pot.x) < CLOSE && Math.abs(foe.y - pot.y) < CLOSE);
    if (!coming && !close.length) return null;
    let best = null;
    for (let dir = 0; dir < 4; dir++) {
      if (!inside(pot.cell + STEP[dir]) || !POT_ROLLS.has(this.ground[pot.cell + STEP[dir]])) continue;
      const [x, y] = [pot.x + DX[dir] * CELL, pot.y + DY[dir] * CELL];
      let worth = Math.min(60, ...foes.map((foe) => Math.max(Math.abs(foe.x - x), Math.abs(foe.y - y))));
      if (coming) worth += Math.abs(DX[coming.dir] ? y - coming.y : x - coming.x) * 2;
      if (!best || worth > best.worth) best = { dir, worth };
    }
    return best && [WAYS[best.dir]];
  }

  auto() {
    return this.s.cat ? this.withCat() : this.fight();
  }

  // The Cat

  falling() {
    const { cat } = this.s;
    return cat?.box && (cat.state === CS.MARK || cat.state === CS.REACH) ? cat.box : null;
  }

  within({ x0, x1, y0, y1 }, cell) {
    return (cell & 15) >= x0 && (cell & 15) <= x1 && cell >> 4 >= y0 && cell >> 4 <= y1;
  }

  /** The arm counts too, and it always reaches in from the top edge. */
  catBody() {
    const { cat } = this.s;
    if (cat.cover) return cat.cover;
    return cat.box && cat.state === CS.MARK ? { ...cat.box, y0: cat.fight === FIGHT_TAIL ? cat.box.y0 : 0 } : null;
  }

  leave(box, ways) {
    const out = Array.from({ length: CELLS }, (_, cell) => cell).filter((cell) => inside(cell) && ways.cost[cell] < Infinity && !this.within(box, cell))
      .sort((a, b) => ways.cost[a] - ways.cost[b])[0];
    return out === undefined ? [] : this.steer(out, ways);
  }

  keepOut(buttons) {
    const box = this.falling();
    if (!box || this.within(box, this.s.pot.cell)) return buttons;
    return buttons.filter((button) => !WAYS.includes(button) || !this.within(box, this.s.pot.cell + STEP[WAYS.indexOf(button)]));
  }

  catLine(body, ways) {
    let best = null;
    for (let cell = 0; cell < CELLS; cell++) {
      if (!inside(cell) || !(ways.cost[cell] < Infinity) || this.within(body, cell)) continue;
      for (let dir = 0; dir < 4; dir++) {
        for (let n = 1; n < 8; n++) {
          const to = cell + STEP[dir] * n;
          if (!inside(to)) break;
          if (this.within(body, to)) {
            const cost = ways.cost[cell] + n / 4;
            if (!best || cost < best.cost) best = { cell, dir, cost };
            break;
          }
          if (!EMBER_PASSES.has(this.ground[to])) break;
        }
      }
    }
    return best;
  }

  hitCat(line, ways) {
    const go = this.steer(line.cell, ways);
    if (go.length) return go;
    return this.face(line.dir, this.s.cat.state === CS.HOLD && this.s.embers < EMBERS && this.fresh("b") ? ["b"] : []);
  }

  /** Shards under the paw count as three hits, and every other blow falls round the pot. */
  trap(ways) {
    const { pot, lumps, embers, cat } = this.s;
    const free = (cell) => inside(cell) && this.ground[cell] === G.FLOOR && !this.stage.gates.includes(cell);
    const far = (cell) => Math.min(...this.stage.stand.map((stand) => apart(stand, cell))) >= FAR_FROM_JARS;
    if (!this.snare) {
      let best = null;
      for (let cell = 0; cell < CELLS; cell++) {
        if (!inside(cell) || !(ways.cost[cell] < 12) || !free(cell) || !far(cell) || (cell >> 4) < 2 || (cell >> 4) > 9) continue;
        for (let dir = 0; dir < 4; dir++) {
          if (!free(cell + STEP[dir]) || !free(cell - STEP[dir])) continue;
          if (!best || ways.cost[cell] < best.cost) best = { cell, dir, cost: ways.cost[cell] };
        }
      }
      this.snare = best;
    }
    if (!this.snare) return [];
    const { cell, dir } = this.snare;
    const go = this.steer(cell, ways);
    if (go.length && !(pot.cell === cell && pot.dir === dir)) return go;
    const ahead = cell + STEP[dir];
    const ground = this.ground[ahead];
    if (ground === G.SHARDS || (ground === G.FLOOR && (!lumps || !this.options.bake)) || cat.state === CS.MARK) return [];
    if (pot.dir !== dir) return [WAYS[dir]];
    if (ground === G.FLOOR) return this.fresh("a") ? ["a"] : [];
    if ([G.WET, G.BAKED, G.CRACKED].includes(ground)) return embers || !this.fresh("b") ? [] : ["b"];
    this.snare = null;
    return [];
  }

  withCat() {
    const { cat, foes, jars } = this.s;
    const ways = this.potWays();
    const box = this.falling();
    if (box && this.within(box, this.s.pot.cell)) return this.leave(box, ways);
    const thief = foes.some((foe) => foe.jar);
    const body = this.catBody();
    const line = body && this.catLine(body, ways);
    if (cat.state === CS.HOLD && line && line.cost < (thief ? 2 : 6)) return this.hitCat(line, ways);
    if (thief || jars.some((jar) => jar.state === J.LOOSE) || this.urgent()[0]?.near < 200) return this.keepOut(this.fight() ?? []);
    if (line) return this.keepOut(this.hitCat(line, ways));
    if (foes.length) return this.keepOut(this.fight() ?? []);
    return this.trap(ways);
  }

  fight() {
    const { jars, foes } = this.s;
    if (!this.options.look) {
      const away = this.flee();
      if (away) return away;
    }
    const order = this.urgent();
    if (order[0]?.foe.jar) return this.hunt(order[0].foe.i);
    const loose = jars.find((jar) => jar.state === J.LOOSE);
    if (loose) return this.fetch(loose.j) ?? [];
    if (order.length) return this.hunt(order[0].foe.i) ?? [];
    if (this.options.notice) return this.shoot() ?? this.steer(this.stage.pot, this.potWays());
    return foes.length ? [] : this.guard();
  }

  // Building

  lineTo(target, ways) {
    let best = null;
    for (let dir = 0; dir < 4; dir++) {
      for (let n = 1; n < 7; n++) {
        const cell = target - STEP[dir] * n;
        if (!inside(cell) || !EMBER_PASSES.has(this.ground[cell])) break;
        const cost = ways.cost[cell] + n / 4;
        if (cost < Infinity && (!best || cost < best.cost)) best = { cell, dir, cost };
      }
    }
    return best;
  }

  bake(cell) {
    if (this.ground[cell] !== G.WET) return null;
    const ways = this.potWays();
    const spot = this.lineTo(cell, ways);
    if (!spot) return null;
    for (let dir = 0; dir < 4; dir++) {
      if (this.wallAhead(this.s.pot.cell, dir).cell === cell) return this.face(dir, this.s.embers || !this.fresh("b") ? [] : ["b"]);
    }
    return this.steer(spot.cell, ways);
  }

  handle(cell, ground) {
    if (this.ground[cell] !== ground) return null;
    const ways = this.potWays();
    const { pot } = this.s;
    const dir = STEP.findIndex((d) => pot.cell + d === cell);
    if (dir >= 0) {
      const centred = this.steer(pot.cell, ways);
      if (centred.length && pot.dir !== dir) return centred;
      if (pot.dir !== dir) return [WAYS[dir]];
      return this.fresh("a") ? ["a"] : [];
    }
    const beside = STEP.map((d) => cell + d).filter((c) => inside(c) && ways.cost[c] < Infinity).sort((a, b) => ways.cost[a] - ways.cost[b])[0];
    return beside === undefined ? null : this.steer(beside, ways);
  }

  /** The heat of a glaze pot is not in main memory: hits are counted, and a push in vain means one missed. */
  takeGlaze(task) {
    if (this.ground[task.cell] !== G.POT) return null;
    const ways = this.potWays();
    const { pot, embers } = this.s;
    const dir = [0, 1, 2, 3].find((d) => this.wallAhead(pot.cell, d).cell === task.cell);
    if (dir === undefined) {
      const spot = this.lineTo(task.cell, ways);
      return spot && this.steer(spot.cell, ways);
    }
    if (task.fired < POT_EMBERS) {
      const turn = this.steer(pot.cell, ways);
      if (turn.length && pot.dir !== dir) return turn;
      if (pot.dir !== dir) return [WAYS[dir]];
      if (embers || !this.fresh("b")) return [];
      task.fired++;
      return ["b"];
    }
    if (embers) return [];
    task.pushed += TICK;
    if (task.pushed > 8 * POT_FRAMES) Object.assign(task, { fired: POT_EMBERS - 1, pushed: 0 });
    return [WAYS[dir]];
  }

  wall(cell) {
    if (this.ground[cell] === G.FLOOR) return this.s.lumps ? this.handle(cell, G.FLOOR) : null;
    return this.options.bake ? this.bake(cell) : null;
  }

  expected() {
    const list = this.s.foes.filter((f) => !f.jar && f.kind !== MOTH).map((f) => ({ cell: inside(f.next) ? f.next : f.cell, kind: f.kind }));
    const wave = this.s.wave;
    for (const entry of this.coming()) if (entry.wave <= wave + 1 && entry.kind !== MOTH) list.push({ cell: this.stage.gates[entry.gate - 1], kind: entry.kind });
    return list;
  }

  detour(ground, enemies) {
    const [now, then] = [this.home(), this.home(ground)];
    return enemies.reduce((sum, { cell }) => sum + Math.min(20, then[cell] - now[cell]), 0);
  }

  withGround(cell, ground) {
    const out = this.ground.slice();
    out[cell] = ground;
    return out;
  }

  tasks() {
    if (this.s.cat) return [];
    const out = [];
    const { lumps, goals } = this.s;
    const enemies = this.expected();
    const ways = this.potWays();
    const wet = [];
    const open = [];
    const crickets = enemies.filter((e) => e.kind === CRICKET);
    for (let cell = 0; cell < CELLS; cell++) {
      if (!inside(cell)) continue;
      if (this.ground[cell] === G.WET) wet.push(cell);
      if (this.ground[cell] === G.FLOOR && !this.stage.gates.includes(cell) && cell !== this.s.pot.cell) open.push(cell);
    }
    const shields = (cell) => crickets.length && goals.some((goal) => {
      const dir = STEP.findIndex((d) => [1, 2, 3, 4].some((n) => goal + d * n === cell && Array.from({ length: n - 1 }, (_, k) => goal + d * (k + 1)).every((c) => EMBER_PASSES.has(this.ground[c]))));
      return dir >= 0 && crickets.some((c) => ((c.cell >> 4) - (goal >> 4)) * DY[dir] + ((c.cell & 15) - (goal & 15)) * DX[dir] > 0);
    });
    if (this.options.bake) {
      const list = wet.map((cell) => ({ cell, gain: this.detour(this.withGround(cell, G.BAKED), enemies) + (shields(cell) ? 6 : 0) }))
        .filter(({ cell, gain }) => gain > 0 && this.lineTo(cell, ways)).sort((a, b) => b.gain - a.gain || a.cell - b.cell);
      for (const { cell } of list.slice(0, 2)) out.push({ name: `bake ${cell}`, kind: "bake", cell });
    }
    if (lumps) {
      const ground = this.options.bake ? G.BAKED : G.WET;
      const onWay = new Set(enemies.flatMap(({ cell, kind }) => this.path({ kind, x: midX(cell), y: midY(cell), cell, next: cell, dir: NOWHERE, speed: 10, state: MS.WALK, timer: 0 }).map((p) => p.cell)));
      const list = open.filter((cell) => onWay.has(cell) && ways.cost[cell] < 12)
        .map((cell) => ({ cell, gain: this.detour(this.withGround(cell, ground), enemies) - ways.cost[cell] / 4 }))
        .filter(({ gain }) => gain > 1).sort((a, b) => b.gain - a.gain || a.cell - b.cell);
      for (const { cell } of list.slice(0, 2)) out.push({ name: `wall ${cell}`, kind: "wall", cell });
    }
    for (let cell = 0; cell < CELLS; cell++) {
      if (this.ground[cell] === G.POT && this.lineTo(cell, ways)?.cost < 14) out.push({ name: `glaze ${cell}`, kind: "glaze", cell, fired: 0, pushed: 0 });
    }
    if (lumps < 2 && !this.s.foes.length) {
      const list = wet.map((cell) => ({ cell, cost: Math.min(...STEP.map((d) => (inside(cell + d) ? ways.cost[cell + d] : Infinity))) + this.detour(this.withGround(cell, G.FLOOR), enemies) * -2 }))
        .filter(({ cost }) => cost < Infinity).sort((a, b) => a.cost - b.cost);
      if (list.length) out.push({ name: `scoop ${list[0].cell}`, kind: "scoop", cell: list[0].cell });
    }
    return out;
  }

  work(task) {
    if (task.kind === "bake") return this.bake(task.cell);
    if (task.kind === "wall") return this.wall(task.cell);
    if (task.kind === "glaze") return this.takeGlaze(task);
    return this.handle(task.cell, G.WET);
  }

  // Choosing

  planFor(task) {
    return {
      name: task.name, task,
      make: () => {
        const trial = { ...task };
        return () => this.work(trial);
      },
    };
  }

  value() {
    const { jars, pot, mends, chips, foes } = this.now;
    const exit = this.exit();
    let sum = SCORE.damage * this.damage + SCORE.chip * (mends * CHIPS + (pot.state === MS.WAIT ? 0 : chips));
    for (const jar of jars) {
      if (jar.state === J.HOME || jar.state === J.FLYING) sum += SCORE.home;
      else if (jar.state === J.LOOSE || jar.state === J.ON_LID) sum += SCORE.out;
      else if (jar.state === J.CARRIED) sum += SCORE.carriedStep * Math.min(12, exit[jar.cell] ?? 0);
    }
    if (foes.length) sum -= SCORE.nearest * Math.min(...foes.map((foe) => apart(foe.cell, pot.cell)));
    return sum;
  }

  run(policy, frames) {
    for (let f = 0; f < frames && this.s.state === ST.PLAY; f += TICK) this.tick(policy() ?? this.auto());
  }

  compare(plans, frames) {
    const here = this.mark();
    const real = this.real;
    this.real = false;
    for (const plan of plans) {
      this.run(plan.make(), frames);
      plan.value = this.value();
      this.back(here);
    }
    this.real = real;
    return plans.reduce((best, plan) => (plan.value > best.value ? plan : best));
  }

  threatened() {
    const { pot, foes, seeds, jars } = this.s;
    return seeds.length > 0 || jars.some((jar) => jar.state === J.LOOSE || jar.state === J.CARRIED)
      || foes.some((foe) => Math.abs(foe.x - pot.x) + Math.abs(foe.y - pot.y) < 72);
  }

  plans() {
    const plans = [{ name: "auto", make: () => () => this.auto() }];
    const order = this.urgent();
    for (const { foe } of order.slice(0, 3)) plans.push({ name: `hunt ${foe.i}`, make: () => () => this.hunt(foe.i) });
    for (const jar of this.s.jars) if (jar.state === J.LOOSE) plans.push({ name: `fetch ${jar.j}`, make: () => () => this.fetch(jar.j) });
    if (this.task) plans.push(this.planFor(this.task));
    const near = this.s.seeds.length || this.s.foes.some((foe) => Math.abs(foe.x - this.s.pot.x) + Math.abs(foe.y - this.s.pot.y) < 56);
    if (near) {
      for (let dir = 0; dir < 4; dir++) {
        plans.push({
          name: `step ${WAYS[dir]}`,
          make: () => {
            let left = 20;
            return () => ((left -= TICK) >= 0 ? [WAYS[dir]] : null);
          },
        });
      }
      plans.push({ name: "stand", make: () => () => this.shoot() ?? [] });
    }
    return plans;
  }

  calm() {
    const { jars } = this.s;
    if (jars.some((jar) => jar.state !== J.HOME && jar.state !== J.LOST)) return false;
    const first = this.urgent().find(({ foe }) => foe.kind !== CRICKET);
    return !first || first.time > 150;
  }

  lookFar() {
    const tasks = this.tasks();
    if (!tasks.length) return;
    const plans = [{ name: "none", make: () => () => this.auto() }, ...tasks.map((task) => this.planFor(task))];
    let best = this.compare(plans, FAR_AHEAD);
    if (best.value < plans[0].value + WORTH_BUILDING) best = plans.find(({ task, value }) => task?.kind === "scoop" && value >= plans[0].value) ?? plans[0];
    this.said.push(`${this.frames} wave ${this.s.wave}: ${plans.map((p) => `${p.name} ${p.value}`).join(", ")} -> ${best.name}`);
    if (best.task) {
      this.task = best.task;
      this.taskEnds = this.frames + TASK_LIMIT;
      this.chosen.push(best.task.name);
    }
  }

  look() {
    if (this.s.wave !== this.seenWave) {
      this.seenWave = this.s.wave;
      this.seen = 0;
      this.slots = new Set();
    }
    const now = new Set(this.s.foes.map((foe) => foe.i));
    for (const i of now) if (!this.slots.has(i)) this.seen++;
    this.slots = now;
  }

  think() {
    if (this.task && (this.frames > this.taskEnds || this.work({ ...this.task }) === null)) this.task = null;
    if (!this.task && this.frames >= this.nextFar && this.calm()) {
      this.lookFar();
      this.nextFar = this.frames + PLAN_EVERY;
    }
    let policy = () => (this.task ? this.work(this.task) : null) ?? this.auto();
    if (this.options.look && this.threatened()) {
      const plans = this.plans();
      const best = plans.length > 1 ? this.compare(plans, AHEAD) : plans[0];
      policy = best.make();
    }
    for (let f = 0; f < THINK && this.s.state === ST.PLAY; f += TICK) {
      this.tick(policy() ?? this.auto());
      this.look();
    }
  }

  // The other characters

  beginner() {
    this.tick(this.auto());
    this.look();
  }

  ring() {
    const inner = new Set(this.stage.stand.flatMap((cell) => [cell, ...[-17, -16, -15, -1, 1, 15, 16, 17].map((d) => cell + d)]).filter(inside));
    const outer = [...new Set([...inner].flatMap((cell) => STEP.map((d) => cell + d)))].filter((cell) => inside(cell) && !inner.has(cell) && !this.stage.gates.includes(cell));
    const ways = this.potWays();
    const byCost = (list) => list.map((cell) => ({ cell, cost: Math.min(...STEP.map((d) => (inside(cell + d) ? ways.cost[cell + d] : Infinity))) })).filter((o) => o.cost < Infinity).sort((a, b) => a.cost - b.cost)[0]?.cell;
    const now = this.shoot();
    if (now && this.s.foes.some((foe) => apart(foe.cell, this.s.pot.cell) < 7)) return this.tick(now);
    const loose = this.s.jars.find((jar) => jar.state === J.LOOSE);
    if (loose) return this.tick(this.fetch(loose.j) ?? []);
    const soft = byCost(outer.filter((cell) => this.ground[cell] === G.WET));
    if (soft !== undefined) return this.tick(this.bake(soft) ?? []);
    const gap = byCost(outer.filter((cell) => this.ground[cell] === G.FLOOR && cell !== this.s.pot.cell));
    if (gap !== undefined && this.s.lumps) return this.tick(this.handle(gap, G.FLOOR) ?? []);
    if (gap !== undefined) {
      const clay = byCost(Array.from({ length: CELLS }, (_, cell) => cell).filter((cell) => inside(cell) && this.ground[cell] === G.WET && !outer.includes(cell)));
      if (clay !== undefined) return this.tick(this.handle(clay, G.WET) ?? []);
    }
    if (!inner.has(this.s.pot.cell)) {
      const back = [...inner].filter((cell) => ways.cost[cell] < Infinity).sort((a, b) => ways.cost[a] - ways.cost[b])[0];
      if (back !== undefined) return this.tick(this.steer(back, ways));
    }
    const first = this.urgent()[0];
    if (first) {
      const spot = [...inner].filter((cell) => ways.cost[cell] < Infinity)
        .sort((a, b) => this.offLine(a, first.foe.cell) + ways.cost[a] / 8 - this.offLine(b, first.foe.cell) - ways.cost[b] / 8)[0];
      return this.tick(now ?? this.steer(spot, ways));
    }
    return this.tick([]);
  }

  offLine(a, b) {
    return Math.min(Math.abs((a >> 4) - (b >> 4)), Math.abs((a & 15) - (b & 15)));
  }

  // A whole stage

  enterMark(symbols) {
    this.plain(["select"], TICK);
    while (this.peek("_state") !== ST.MARK) this.plain([], TICK);
    this.plain([], 30);
    if (this.options.wrongFirst) {
      for (const [button, frames] of [["up", 2 * TICK], ["start", 20], ["down", 2 * TICK]]) {
        this.plain([button], TICK);
        this.plain([], frames);
        if (button === "start") this.shot("refused");
      }
      if (this.peek("_state") !== ST.MARK) throw new Error("a wrong mark is let in");
    }
    symbols.forEach((symbol, i) => {
      const up = symbol <= MARK_SYMBOLS / 2;
      for (let n = up ? symbol : MARK_SYMBOLS - symbol; n; n--) {
        this.plain([up ? "up" : "down"], TICK);
        this.plain([], 2 * TICK);
      }
      if (i === MARK_BOXES - 1) return;
      this.plain(["right"], TICK);
      this.plain([], 2 * TICK);
    });
    this.shot("mark");
  }

  toResult() {
    while (this.peek("_state") === ST.PLAY) this.plain([], TICK);
    this.plain([], 180);
    this.shot("result");
  }

  /** The title must not see a press of Start: it would begin another game. */
  toTitle() {
    const seen = (code) => this.events.filter((event) => event.code === code).length;
    const titles = seen(EV.TITLE);
    let wins = seen(EV.WIN);
    for (let tries = 0; tries < 60 && seen(EV.TITLE) === titles; tries++) {
      this.plain(["start"], TICK);
      for (let f = 0; f < 40 && seen(EV.TITLE) === titles; f += TICK) this.plain([], TICK);
      if (seen(EV.WIN) > wins) {
        wins = seen(EV.WIN);
        this.shot("ending");
      }
    }
    this.plain([], 60);
    this.shot("title-again");
  }

  enter() {
    const { mark } = this.options;
    if (mark && this.peek("_state") === ST.TITLE) this.enterMark(mark);
    for (let n = 0; n < this.options.shelf && this.peek("_state") === ST.TITLE; n++) {
      this.plain(["right"], TICK);
      this.plain([], 2 * TICK);
    }
    const { cardShot } = this.options;
    if (cardShot) {
      this.plain(["start"], TICK);
      while (this.peek("_state") !== ST.CARD) this.plain([], TICK);
      this.plain([], 40);
      this.shot(cardShot);
    }
    for (let tries = 0; tries < 60 && this.peek("_state") !== ST.PLAY; tries++) {
      this.plain(["start"], TICK);
      for (let f = 0; f < 20 && this.peek("_state") !== ST.PLAY; f += TICK) this.plain([], TICK);
    }
    if (this.peek("_state") !== ST.PLAY) throw new Error(`the stage does not start; state ${this.peek("_state")}`);
    do this.plain([], TICK); while (!this.bench.sprites().shown);
  }

  begin() {
    const n = this.peek("_stage");
    this.stage = this.game.stages[n];
    Object.assign(this, {
      ground: Uint8Array.from(this.stage.field), logged: 0, past: [], health: new Uint8Array(MOVERS), damage: 0, hits: 0, chips: 0, bakes: 0, last: [], clock: 0, fired: -99, chosen: [], task: null,
      nextFar: this.frames, seen: 0, seenWave: 0, slots: new Set(), started: this.frames, firstEvent: this.events.length,
      box: null, catWas: CS.AWAY, snare: null,
    });
    this.read();
  }

  /** Rolls to another place first, so that every opening is another game. */
  opening(n) {
    if (!n) return;
    const { cost } = this.potWays();
    const places = Array.from({ length: CELLS }, (_, cell) => cell).filter((cell) => cost[cell] >= 3 && cost[cell] <= 6);
    const to = places[(n * 37) % places.length];
    for (let f = 0; f < 120 && this.s.pot.cell !== to; f += TICK) this.tick(this.steer(to, this.potWays()));
  }

  async film() {
    if (!this.options.film || this.frames < this.nextPicture) return;
    this.pictures.push({ frame: this.frames, png: await this.bench.png() });
    this.nextPicture = this.frames + this.options.film;
  }

  async play(limit) {
    this.begin();
    this.opening(this.options.opening);
    this.nextFar = this.frames;
    const { player, scene, shots } = this.options;
    if (scene) this[scene]();
    let waves = 0;
    let portrait = this.options.portraits?.[this.stage.id];
    const poses = new Map([[CS.MARK, "marks"], [CS.HOLD, "rests"], [CS.JERK, "jerks"]]);
    while (!scene && this.s.state === ST.PLAY && this.frames - this.started < limit) {
      await this.film();
      if (player === "idle") this.tick([]);
      else if (player === "holds-b") this.tick(["b"]);
      else if (player === "beginner") this.beginner();
      else if (player === "ring") this.ring();
      else this.think();
      if (shots && this.count(EV.WAVE) > waves) {
        waves = this.count(EV.WAVE);
        this.shot(`stage-${this.stage.id}-wave-${waves}`);
      }
      const pose = shots && this.now.cat && poses.get(this.now.cat.state);
      if (pose) {
        poses.delete(this.now.cat.state);
        this.shot(`stage-${this.stage.id}-cat-${pose}`);
      }
      if (portrait && this.isCrowded()) {
        this.shot(portrait);
        portrait = null;
      }
    }
    this.plain([], LAST_EVENTS);
    return {
      stage: this.stage.id, won: this.count(EV.STAGE) > 0, lost: this.count(EV.LOSE) > 0, over: this.s.state !== ST.PLAY,
      frames: this.frames - this.started, jars: this.now.jars.filter(({ state }) => state !== J.LOST).length, taken: this.count(EV.TAKEN), broken: this.count(EV.BROKEN),
      bakes: this.bakes, chosen: this.chosen, damage: this.damage, hits: this.hits, waves: this.count(EV.WAVE), measured: this.measured,
    };
  }

  isCrowded() {
    const { cat, foes, embers } = this.now;
    if (cat) return cat.state === CS.HOLD;
    return this.count(EV.WAVE) > 0 && embers > 0 && foes.filter(({ state }) => state !== MS.ENTER).length >= 3;
  }

  // Short runs with one purpose, for test/gates.json

  count(code) {
    return this.events.slice(this.firstEvent).filter((event) => event.code === code).length;
  }

  shot(name) {
    this.steps.at(-1).shot = name;
  }

  until(test, policy = () => [], limit = 2400) {
    for (let f = 0; f < limit && this.s.state === ST.PLAY; f += TICK) {
      if (test()) return true;
      this.tick(policy() ?? []);
      this.look();
    }
    return Boolean(test());
  }

  wait(frames, policy) {
    this.until(() => false, policy, frames);
  }

  fixedPresses() {
    this.measured = {};
    for (const [frames, hold, name] of this.options.presses) {
      this.plain(hold, frames);
      this.read();
      if (!name) continue;
      this.shot(name);
      const { lumps, jars } = this.now;
      this.measured[name] = {
        lumps, jars: jars.map(({ state }) => state), away: jars.filter(({ cell }) => !this.stage.stand.includes(cell)).length, plug: this.ground[this.stage.pot - 1],
      };
    }
  }

  pause() {
    this.plain([], 200);
    this.plain(["start"], TICK);
    this.plain([], 20);
    this.shot("pausing");
    this.bench.audio();
    this.plain([], 98);
    this.measured = { swing: this.bench.audio().swing };
    this.shot("paused");
    this.steps.at(-1).sound = false;
    this.plain(["start"], TICK);
    this.plain([], 60);
    this.shot("goes-on");
    this.measured.goesOn = this.read().state === ST.PLAY;
  }

  nothing() {
    this.wait(100);
    this.shot("open");
  }

  untilWon() {
    this.until(() => this.count(EV.STAGE), undefined, 12000);
    this.shot("won");
    if (this.frames < this.options.atLeast) this.plain([], this.options.atLeast - this.frames);
    this.shot("later");
  }

  sixWalls() {
    const row = 8 * CELL;
    const cells = [2, 3, 4, 5, 6, 7].map((col) => row + col);
    for (const cell of cells) this.until(() => this.ground[cell] === G.WET, () => this.handle(cell, G.FLOOR), 200);
    this.wait(10);
    this.shot("six-walls");
    this.measured = { walls: cells.filter((cell) => this.ground[cell] === G.WET).length, lumps: this.now.lumps };
  }

  /** Of all lanes the one that leaves an ember the most time in the air. */
  longLane() {
    const ways = this.potWays();
    let best = null;
    for (let cell = 0; cell < CELLS; cell++) {
      if (!inside(cell) || !(ways.cost[cell] < 12)) continue;
      for (let dir = 0; dir < 4; dir++) {
        const worth = this.wallAhead(cell, dir).n * 2 - ways.cost[cell];
        if (!best || worth > best.worth) best = { cell, dir, worth };
      }
    }
    return best;
  }

  /** With ox-red four embers fly, else two. */
  manyEmbers() {
    const { cell, dir } = this.longLane();
    this.until(() => this.now.pot.cell === cell && !this.steer(cell, this.potWays()).length, () => this.steer(cell, this.potWays()));
    this.until(() => this.now.pot.dir === dir, () => [WAYS[dir]], 20);
    let most = 0;
    this.until(() => (most = Math.max(most, this.now.embers)) >= 4, () => ["b"], 90);
    this.shot("four-embers");
    return most;
  }

  alwaysRed() {
    this.until(() => this.bakes, () => (this.s.embers || !this.fresh("b") ? [] : ["b"]), 60);
    this.measured = { embers: this.manyEmbers() };
  }

  glaze() {
    const { potNumber, kind } = this.options;
    const cell = [...this.ground.keys()].filter((at) => this.ground[at] === G.POT)[potNumber];
    const task = { cell, fired: 0, pushed: 0 };
    const { mends } = this.now;
    let before = null;
    this.until(() => this.ground[cell] !== G.POT, () => {
      if (task.pushed) before = this.mark();
      return this.flee() ?? this.takeGlaze(task) ?? this.auto();
    }, 3000);
    this.wait(4);
    this.shot("taken");
    this.measured = { glaze: this.peek("_glaze"), mends: this.now.mends - mends };
    if (kind === "red") this.measured.embers = this.manyEmbers();
    if (kind === "black") this.measured.broken = this.smashOne();
    if (kind === "ice") this.measured.pace = this.paces(before);
    this.wait(20);
    this.shot("after");
  }

  smashOne() {
    const ways = this.potWays();
    const walls = [...this.ground.keys()].filter((cell) => [G.WET, G.BAKED].includes(this.ground[cell]) && this.lineTo(cell, ways));
    const wall = walls.sort((a, b) => this.lineTo(a, ways).cost - this.lineTo(b, ways).cost)[0];
    const spot = this.lineTo(wall, ways);
    this.until(() => this.now.pot.cell === spot.cell && !this.steer(spot.cell, this.potWays()).length, () => this.steer(spot.cell, this.potWays()));
    this.until(() => this.now.pot.dir === spot.dir, () => [WAYS[spot.dir]], 20);
    this.tick(["b"]);
    this.until(() => !this.now.embers, () => [], 60);
    this.shot("smashed");
    return [G.FLOOR, G.SHARDS].includes(this.ground[wall]);
  }

  /** Pixels in 60 frames of all that walk. */
  pace() {
    const walkers = this.now.foes.filter(({ state }) => state === MS.WALK);
    this.wait(60);
    return walkers.reduce((sum, { i, x, y }) => {
      const later = this.now.foes.find((foe) => foe.i === i);
      return sum + (later ? Math.abs(later.x - x) + Math.abs(later.y - y) : 0);
    }, 0);
  }

  paces(before) {
    const here = this.mark();
    this.real = false;
    this.back(before);
    const usual = this.pace();
    this.back(here);
    this.real = true;
    return { usual, slow: this.pace() };
  }

  losePot() {
    const nearest = () => this.now.foes.reduce((a, b) => (!a || apart(b.cell, this.now.pot.cell) < apart(a.cell, this.now.pot.cell) ? b : a), null);
    this.until(() => this.count(EV.LOSE), () => {
      const foe = nearest();
      return this.steer(foe && foe.state !== MS.ENTER ? foe.cell : this.stage.pot, this.potWays());
    }, 9000);
    while (!this.count(EV.LOSE) && this.peek("_state") !== ST.PLAY) this.plain([], TICK);
    this.plain([], 60);
    this.shot("lost");
    const starts = this.count(EV.START);
    for (let n = 0; n < 20 && this.count(EV.START) === starts; n++) {
      this.plain(["start"], TICK);
      this.plain([], 40);
    }
    this.shot("again");
  }

  loseJars() {
    this.until(() => this.count(EV.GONE) === 1);
    this.shot("first-jar-gone");
    this.until(() => false, undefined, 6000);
    this.plain([], 30);
    this.shot("lost");
  }

  seedBack() {
    const cricket = () => this.now.foes.find((foe) => foe.kind === CRICKET);
    const hide = () => this.flee() ?? this.steer(this.stage.pot, this.potWays());
    this.until(() => this.now.wave === 2, () => this.auto(), 3600);
    this.until(() => cricket()?.state === MS.WAIT, hide);
    this.shot("head-up");
    this.until(() => this.now.seeds.length, hide);
    this.wait(6, hide);
    this.shot("seed-flies");
    this.until(() => this.now.turned, hide);
    this.wait(6, hide);
    this.shot("seed-turned");
    this.until(() => !cricket(), hide, 120);
    this.wait(6, hide);
    this.shot("cricket-beaten");
  }

  rescue() {
    const thief = () => this.now.foes.find((foe) => foe.jar);
    const far = () => thief() && Math.min(...this.stage.stand.map((cell) => apart(cell, thief().cell))) >= 2;
    this.until(far, () => this.flee());
    this.shot("jar-taken");
    this.until(() => this.count(EV.WAKE), () => this.auto());
    this.wait(6, () => []);
    this.shot("jar-awake");
    this.until(() => this.now.jars.some((jar) => jar.state === J.LOOSE), () => this.auto());
    this.wait(6, () => []);
    this.shot("jar-loose");
    this.until(() => this.count(EV.BACK), () => this.auto());
    this.wait(20, () => []);
    this.shot("jar-home");
  }

  lineBeside(foe, ways) {
    const way = new Set(this.path(foe).map(({ cell }) => cell));
    let best = null;
    for (const jar of this.now.jars) {
      for (let dir = 0; dir < 4; dir++) {
        for (let n = 1; n < 6; n++) {
          const cell = jar.cell - STEP[dir] * n;
          if (!inside(cell) || !EMBER_PASSES.has(this.ground[cell])) break;
          const beside = Math.abs(DX[dir] ? midY(cell) - foe.y : midX(cell) - foe.x) >= CELL;
          const cost = ways.cost[cell] + (way.has(cell) ? 9 : 0) + Math.abs(jar.x - foe.x) / CELL + Math.abs(jar.y - foe.y) / CELL;
          if (beside && cost < (best?.cost ?? Infinity)) best = { cell, dir, cost, jar };
        }
      }
    }
    return best;
  }

  wake() {
    const beetle = () => this.now.foes[0];
    const near = (jar, foe, range) => Math.abs(jar.x - foe.x) <= range && Math.abs(jar.y - foe.y) <= range;
    const track = [];
    let line = null;
    const follow = () => {
      track.push(beetle() ? [beetle().x, beetle().y] : track.at(-1) ?? [0, 0]);
    };
    const ready = () => {
      follow();
      if (!beetle()) return [];
      const ways = this.potWays();
      line = this.lineBeside(beetle(), ways);
      if (!line) return [];
      const go = this.steer(line.cell, ways);
      return go.length ? go : this.face(line.dir, []);
    };
    this.until(() => beetle() && line && near(line.jar, beetle(), RANGE + 8), ready);
    this.until(() => this.count(EV.WAKE), () => {
      const buttons = ready();
      return buttons.length ? buttons : this.fresh("b") ? ["b"] : [];
    }, 60);
    this.shot("jar-woken");
    const woken = track.length;
    this.wait(30, () => follow());
    this.shot("beetle-in-the-light");
    this.wait(30, () => follow());
    this.shot("half-a-second-later");
    const way = (from, to) => track.slice(from, to).reduce((sum, [x, y], i, list) => (i ? sum + Math.abs(x - list[i - 1][0]) + Math.abs(y - list[i - 1][1]) : 0), 0);
    this.measured = { before: way(woken - 31, woken), after: way(woken - 1, woken + 30), alive: Boolean(beetle()) };
  }

  mend() {
    const nearest = () => this.now.foes.reduce((a, b) => (!a || apart(b.cell, this.now.pot.cell) < apart(a.cell, this.now.pot.cell) ? b : a), null);
    this.until(() => this.count(EV.BROKEN), () => (nearest() ? this.steer(nearest().cell, this.potWays()) : []));
    this.wait(10, () => []);
    this.shot("broken");
    this.until(() => this.count(EV.MENDED));
    this.wait(6, () => []);
    this.shot("mended");
    const before = this.count(EV.WAVE);
    this.until(() => this.damage > 0, () => this.auto());
    this.shot("golden-ember");
    this.until(() => this.count(EV.WAVE) > before, () => this.auto());
    this.wait(20, () => []);
  }

  // Each enemy shows its own habit first, then it is fought

  hide() {
    return this.flee() ?? this.steer(this.stage.pot, this.potWays());
  }

  /** Fights everybody but this kind. */
  spare(kind) {
    const away = this.flee();
    if (away) return away;
    this.s = { ...this.s, foes: this.s.foes.filter((foe) => foe.kind !== kind) };
    return this.auto();
  }

  /** Bakes every wet wall it can reach, so that a room has no soft way in. */
  seal() {
    const away = this.flee();
    if (away) return away;
    const ways = this.potWays();
    const soft = [...this.ground.keys()].filter((cell) => this.ground[cell] === G.WET && this.lineTo(cell, ways));
    const next = soft.sort((a, b) => this.lineTo(a, ways).cost - this.lineTo(b, ways).cost)[0];
    return next === undefined ? this.auto() : this.bake(next);
  }

  everShot() {
    return this.steps.some(({ hold }) => hold.includes("b"));
  }

  habit() {
    const { who } = this.options;
    const kind = KINDS.indexOf(LETTER[who]);
    const all = () => this.now.foes.filter((foe) => foe.kind === kind && foe.state !== MS.ENTER);
    const nth = who === "mouse" ? 1 : 0;
    this.until(() => all().length > nth, () => (who === "pincer" ? this.seal() : this.hide()), 5000);
    const first = all()[nth];
    if (!first) throw new Error(`no ${who} comes`);
    const one = () => this.now.foes.find((foe) => foe.i === first.i);
    this.measured = this[who](one, all);
    this.until(() => !one(), () => this.auto());
    this.measured.beaten = this.bench.ram(this.game.at._m_state + first.i, 1)[0] === MS.BEATEN;
    this.wait(8, () => []);
    this.shot("beaten");
  }

  ant(one, all) {
    this.until(() => all().length === JARS, () => this.hide());
    this.wait(20, () => this.hide());
    this.shot("in-a-file");
    const file = all();
    return { gaps: file.slice(1).map((foe, k) => pixels(foe, file[k])) };
  }

  /** Waits for a snap or a push at a wall of this ground. */
  opens(one, wanted, policy, [during, after]) {
    const at = () => (one()?.state === MS.CHEW && this.ground[one().next] === wanted ? one().next : 0);
    this.until(at, policy);
    const wall = at();
    const from = this.frames;
    this.wait(16, policy);
    this.shot(during);
    this.until(() => this.ground[wall] !== wanted, policy);
    const frames = this.frames - from;
    const opened = wall > 0 && OPENED.has(this.ground[wall]);
    this.wait(6, policy);
    this.shot(after);
    return { frames, opened, shot: this.everShot() };
  }

  beetle(one) {
    return this.opens(one, G.WET, () => this.hide(), ["rams-the-wall", "wall-open"]);
  }

  pincer(one) {
    return this.opens(one, G.BAKED, () => this.spare(one()?.kind), ["claw-up", "wall-cut"]);
  }

  cricket(one) {
    let up = 0;
    let seen = false;
    this.until(() => this.now.seeds.length, () => {
      up = one()?.state === MS.WAIT ? up + TICK : 0;
      if (up === 20 && !seen) {
        this.shot("head-up");
        seen = true;
      }
      return this.hide();
    });
    const away = Math.min(...[this.now.pot.cell, ...this.now.jars.map(({ cell }) => cell)].map((cell) => apart(cell, one().cell)));
    this.wait(6, () => this.hide());
    this.shot("seed-flies");
    return { up, away };
  }

  moth(one) {
    this.until(() => one()?.state === MS.FLY && WALLS.has(this.ground[one().cell]), () => this.hide());
    const { cell } = one();
    const wall = this.ground[cell];
    this.wait(8, () => this.hide());
    this.shot("over-the-wall");
    this.until(() => one()?.cell !== cell, () => this.hide());
    return { wall, whole: this.ground[cell] === wall, shot: this.everShot() };
  }

  mouse(one) {
    const seen = { frames: 0, way: 0, wind: 0, burst: false };
    let last = one();
    let wind = 0;
    let before = this.ground.slice();
    this.until(() => {
      const foe = one();
      if (!foe) return true;
      if (foe.state === MS.DASH && last.state === MS.DASH && !foe.jar) {
        seen.frames += TICK;
        seen.way += pixels(foe, last);
      }
      wind = foe.state === MS.WAIT ? wind + TICK : 0;
      if (wind === 20 && seen.wind < 20) this.shot("winds");
      seen.wind = Math.max(seen.wind, wind);
      const open = OPENED.has(this.ground[foe.next]);
      const soft = before[foe.next] === G.WET;
      before = this.ground.slice();
      if (soft && open && !seen.burst) {
        seen.burst = true;
        this.shot("bursts-through");
      }
      last = foe;
      return seen.burst && seen.wind >= 40 && !wind;
    }, () => this.hide());
    return { ...seen, shot: this.everShot() };
  }

  shellback(one) {
    const { hp } = one();
    let met = 0;
    let before = [];
    this.atShell = true;
    this.until(() => {
      const foe = one();
      const gone = before.filter(({ i }) => !this.now.flying.some((shot) => shot.i === i));
      if (!foe || foe.hp < hp) return true;
      met += gone.filter((shot) => Math.abs(shot.x - foe.x) < CELL && Math.abs(shot.y - foe.y) < CELL).length;
      before = this.now.flying;
      return met >= 2;
    }, () => this.flee() ?? this.hunt(one().i));
    this.shot("shell-hit");
    this.atShell = false;
    const unhurt = one()?.hp === hp;
    this.until(() => !(one()?.hp === hp), () => this.auto());
    this.shot("head-hit");
    return { met, unhurt };
  }

  frog(one) {
    let last = one();
    let over = 0;
    let wall = 0;
    this.until(() => {
      const foe = one();
      if (!foe) return true;
      if (foe.state === MS.HOP && last.state !== MS.HOP && apart(last.cell, foe.next) === 2) {
        const middle = (last.cell + foe.next) / 2;
        if (WALLS.has(this.ground[middle])) [over, wall] = [middle, this.ground[middle]];
      }
      last = foe;
      return over;
    }, () => this.hide());
    this.wait(12, () => this.hide());
    this.shot("over-the-wall");
    this.until(() => one()?.state !== MS.HOP, () => this.hide());
    const from = this.frames;
    this.until(() => !one() || one().state === MS.HOP, () => this.hide());
    return { over, whole: over > 0 && this.ground[over] === wall, rest: this.frames - from, shot: this.everShot() };
  }

  stream() {
    const flows = (cell) => STREAMS.indexOf(this.ground[cell]);
    const ways = this.potWays();
    const long = (cell) => flows(cell) >= 0 && [1, 2, 3].every((n) => flows(cell + STEP[flows(cell)] * n) === flows(cell));
    const to = [...this.ground.keys()].filter((cell) => long(cell) && ways.cost[cell] < Infinity).sort((a, b) => ways.cost[a] - ways.cost[b])[0];
    this.until(() => this.now.pot.cell === to, () => this.steer(to, this.potWays()), 600);
    this.wait(4);
    const from = this.now.pot;
    const way = flows(from.cell);
    this.shot("on-the-stream");
    this.wait(40);
    this.shot("carried");
    const { pot } = this.now;
    this.measured = { carried: (pot.x - from.x) * DX[way] + (pot.y - from.y) * DY[way] };
    const rider = () => this.now.foes.find((foe) => foe.state === MS.WALK && long(foe.cell));
    this.until(rider, () => this.hide());
    const start = rider();
    this.wait(40, () => this.hide());
    this.shot("an-ant-rides");
    const end = this.now.foes.find((foe) => foe.i === start.i);
    this.measured.ant = { own: Math.round((start.speed * 40) / 16), went: pixels(start, end) };
  }

  vent() {
    this.until(() => this.bakes, () => this.hide());
    this.shot("steam-bakes");
    this.measured = { baked: this.bakes, shot: this.everShot() };
    this.until(() => this.count(EV.WAVE), () => this.auto());
    const vents = [...this.ground.keys()].filter((cell) => this.ground[cell] === G.VENT);
    const { hits } = this;
    this.until(() => this.hits > hits, () => {
      const ways = this.potWays();
      const near = vents.filter((cell) => ways.cost[cell] < Infinity).sort((a, b) => ways.cost[a] - ways.cost[b])[0];
      return this.steer(near, ways);
    });
    const { pot, foes, seeds } = this.now;
    this.shot("steam-hurts");
    Object.assign(this.measured, {
      onVent: this.ground[pot.cell] === G.VENT, alone: !seeds.length && !foes.length, hurt: this.hits > hits,
    });
    this.wait(20);
  }

  /** Brick stops the seeds; porcelain would send them back and beat the crickets. */
  restless() {
    const thief = () => this.now.foes.find((foe) => foe.kind === CRICKET && foe.jar);
    this.until(() => this.now.foes.length === JARS, () => this.hide());
    const last = this.frames;
    this.wait(600, () => this.hide());
    this.shot("only-dodges");
    this.until(() => thief() || !this.now.foes.length, () => this.hide(), 6000);
    this.wait(20, () => this.hide());
    this.shot("cricket-turns-thief");
    this.measured = { thief: thief() ? this.frames - last : 0, shot: this.everShot() };
    this.until(() => this.count(EV.WAVE), () => this.auto(), 6000);
    this.measured.over = this.frames - last;
    this.wait(20);
    this.shot("wave-over");
  }
}

async function playJob({ rom, game, cheats, options, limit, before, replay }) {
  const bench = await window.pocketcartTest.open(rom);
  if (cheats.length) {
    const unread = await bench.cheats(cheats);
    if (unread.length) throw new Error(`PocketCart cannot read the cheat ${unread.join(" ")}`);
  }
  const player = new Player(bench, game, options);
  try {
    const played = [];
    if (replay) {
      for (const { frames, hold = [], shot } of replay) {
        player.plain(hold, frames);
        if (shot) player.shot(shot);
      }
      played.push({});
    } else {
      player.plain([], before);
    }
    for (let n = 0; !replay && n < (options.stages ?? 1) && (!n || played.at(-1).won); n++) {
      player.enter();
      played.push(await player.play(limit));
    }
    if (options.shots && played.at(-1).won) player.toResult();
    if (options.ending && played.at(-1).won) player.toTitle();
    const steps = player.steps.map(({ frames, hold, shot, sound }) => ({ frames, hold, shot, sound }));
    const { events, cues, effects, said, pictures } = player;
    return { ...played.at(-1), played, events, cues, effects, said, steps, pictures };
  } finally {
    bench.close();
  }
}
