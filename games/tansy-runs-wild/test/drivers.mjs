// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Two machines that play.mjs can drive frame by frame, with the same calls: open, step, picture, sent, close.

import { spawn, spawnSync } from "node:child_process";
import { createReadStream, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { PAD } from "./script.mjs";

const LATE = 0xf0;
const SCREEN = 256;
const ZOOM = 3;
const HIDDEN = 239;
const [EVENT, HAPTIC, FX] = [1, 2, 3];
const LAST_WAIT = 3000;

const tally = (codes) => codes.reduce((sum, code) => ({ ...sum, [code]: (sum[code] ?? 0) + 1 }), {});

function helper(name) {
  let folder = dirname(fileURLToPath(import.meta.url));
  const kit = () => join(folder, "pocketcart-game-maker", "tools", "lib");
  while (!existsSync(kit())) {
    if (dirname(folder) === folder) throw new Error("the folder pocketcart-game-maker was not found beside or above this game");
    folder = dirname(folder);
  }
  return import(pathToFileURL(join(kit(), name)));
}

export async function pocketcartDriver({ rom, watched }) {
  const { openSite, siteUrl } = await helper("site.mjs");
  const { page, site, close } = await openSite(siteUrl());
  console.log(`PocketCart ${site.url} (build ${site.build})`);
  const data = readFileSync(rom).toString("base64");
  const names = Object.keys(PAD);
  let events = [];
  return {
    async open(codes) {
      events = [];
      const unread = await page.evaluate(async ([game, cheats]) => {
        window.tansyBench?.close();
        window.tansyBench = await window.pocketcartTest.open(game);
        return cheats.length ? window.tansyBench.cheats(cheats) : [];
      }, [data, codes]);
      if (unread.length) throw new Error(`PocketCart cannot read the cheat ${unread.join(", ")}`);
    },
    async step(pad) {
      const seen = await page.evaluate(([held, list]) => {
        const bench = window.tansyBench;
        bench.hold(held, 1);
        bench.run(1);
        const ram = bench.ram();
        return { bytes: list.map((a) => ram[a]), news: bench.events().map(({ code }) => code), onLine: bench.sprites().maxPerLine };
      }, [names.filter((name) => pad & PAD[name]), watched]);
      if (seen.news.length) events = [...events, ...seen.news];
      return { ...seen, events };
    },
    picture: async (path) => writeFileSync(path, Buffer.from(await page.evaluate(() => window.tansyBench.png()), "base64")),
    async sent() {
      const [haptics, fx] = await page.evaluate(() => ["haptics", "fx"].map((kind) => window.tansyBench[kind]().map(({ code }) => code)));
      return { haptics: tally(haptics), fx: tally(fx), late: events.filter((code) => code === LATE).length };
    },
    close,
  };
}

const LEAST_HOLD = 2;

/** PocketCart holds each press for two frames at least, and shows one that comes sooner as a release and a press. */
export function padLatch() {
  let [held, waiting, out] = [0, 0, 0];
  const left = new Uint8Array(8);
  return (pad) => {
    waiting |= pad & ~held;
    held = pad;
    for (let k = 0; k < 8; k++) {
      const bit = 1 << k;
      if (!(waiting & bit)) {
        if (left[k]) left[k]--;
        else if (!(held & bit)) out &= ~bit;
      } else if (out & bit) out &= ~bit;
      else {
        out |= bit;
        waiting &= ~bit;
        left[k] = LEAST_HOLD - 1;
      }
    }
    return out;
  };
}

/* ---- Mesen writes a frame's memory into one pipe and waits for the buttons in another ---- */

function savePng(path, small, from) {
  const wide = from * ZOOM;
  const high = small.length / 3 / from * ZOOM;
  const raw = Buffer.alloc(high * (wide * 3 + 1));
  for (let y = 0; y < high; y++) {
    for (let x = 0; x < wide; x++) {
      const at = (Math.floor(y / ZOOM) * from + Math.floor(x / ZOOM)) * 3;
      small.copy(raw, y * (wide * 3 + 1) + 1 + x * 3, at, at + 3);
    }
  }
  const chunk = (type, body) => {
    const data = Buffer.concat([Buffer.from(type), body]);
    const out = Buffer.alloc(data.length + 8);
    out.writeUInt32BE(body.length, 0);
    data.copy(out, 4);
    out.writeUInt32BE(crc32(data) >>> 0, data.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(wide, 0);
  head.writeUInt32BE(high, 4);
  head.set([8, 2], 8);
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

const mesenLua = ({ hold, box, cheats, watched, at }) => `${hold}
local out = io.open("${box}/state", "wb")
local into = io.open("${box}/pads", "rb")
local mem = emu.memType.nesDebug
local list = { ${watched.join(",")} }
local pad, codes = 0, {}
local function sends(kind, address)
  emu.addMemoryCallback(function() codes[#codes + 1] = string.char(kind, emu.getState()["cpu.a"]) end, emu.callbackType.exec, address)
end
sends(${EVENT}, ${at("_pc_event")})
sends(${HAPTIC}, ${at("_pc_haptic")})
sends(${FX}, ${at("_pc_fx")})
emu.addEventCallback(function() hold(pad, 0) end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  ${cheats.map((code) => `emu.write(0x${code.slice(0, 4)}, 0x${code.slice(-2)}, mem)`).join("\n  ")}
  local t = {}
  for i, a in ipairs(list) do t[i] = string.char(emu.read(a, mem)) end
  t[#t + 1] = string.char(emu.read(${at("_pc_lag")}, mem), #codes)
  out:write(table.concat(t), table.concat(codes))
  out:flush()
  codes = {}
  while true do
    local ask = into:read(1)
    if not ask then emu.stop(0) return end
    if ask ~= "P" then
      pad = into:read(1):byte(1)
      return
    end
    local b = emu.getScreenBuffer()
    local p = {}
    for i = 1, #b do local c = b[i]; p[i] = string.char(c >> 16 & 255, c >> 8 & 255, c & 255) end
    out:write(string.pack("<I4", #b), table.concat(p))
    out:flush()
  end
end, emu.eventType.endFrame)
`;

export async function mesenDriver({ rom, watched, at }) {
  const { HOLD_LUA, MESEN_MISSING, findMesen } = await helper("mesen.mjs");
  const program = findMesen();
  if (!program) throw new Error(MESEN_MISSING);
  let game = null;

  async function close() {
    if (!game) return;
    const { child, pads, box } = game;
    game = null;
    pads.end();
    if (child.exitCode === null) {
      await new Promise((done) => {
        child.once("exit", done);
        setTimeout(() => child.kill("SIGKILL"), LAST_WAIT).unref();
      });
    }
    rmSync(box, { recursive: true, force: true });
  }

  async function take(n) {
    while (game.held.length < n) {
      const { value, done } = await game.source.next();
      if (done) throw new Error("Mesen stopped");
      game.held = Buffer.concat([game.held, value]);
    }
    const got = game.held.subarray(0, n);
    game.held = game.held.subarray(n);
    return got;
  }
  const codesOf = (kind) => game.codes.filter(([k]) => k === kind).map(([, code]) => code);

  async function look() {
    const bytes = [...await take(watched.length)];
    const [late, sent] = await take(2);
    const codes = await take(2 * sent);
    for (let i = 0; i < codes.length; i += 2) game.codes.push([codes[i], codes[i + 1]]);
    game.late = late;
    const [oam, lines] = [bytes.slice(-256), new Uint8Array(SCREEN + 8)];
    for (let i = 0; i < 256; i += 4) if (oam[i] < HIDDEN) for (let y = 0; y < 8; y++) lines[oam[i] + y]++;
    return { bytes, events: codesOf(EVENT), onLine: Math.max(...lines) };
  }

  return {
    async open(cheats) {
      await close();
      const box = mkdtempSync(join(tmpdir(), "tansy-play-"));
      spawnSync("mkfifo", [join(box, "state"), join(box, "pads")]);
      mkdirSync(join(box, ".config", "Mesen2"), { recursive: true });
      const settings = { Nes: { Port1: { Type: "NesController" }, Port2: { Type: "NesController" } }, Debug: { ScriptWindow: { AllowIoOsAccess: true, ScriptTimeout: 600 } } };
      writeFileSync(join(box, ".config", "Mesen2", "settings.json"), JSON.stringify(settings));
      writeFileSync(join(box, "script.lua"), mesenLua({ hold: HOLD_LUA, box, cheats, watched, at }));
      const child = spawn(program, ["--testrunner", "--timeout=3000", rom, join(box, "script.lua")], { env: { ...process.env, HOME: box }, stdio: "ignore" });
      const pads = createWriteStream(join(box, "pads"));
      pads.on("error", () => {});
      game = { child, box, pads, source: createReadStream(join(box, "state"))[Symbol.asyncIterator](), held: Buffer.alloc(0), codes: [], late: 0, latch: padLatch() };
      await look();
    },
    step(pad) {
      game.pads.write(Buffer.from([0, game.latch(pad)]));
      return look();
    },
    async picture(path) {
      game.pads.write("P");
      savePng(path, await take((await take(4)).readUInt32LE() * 3), SCREEN);
    },
    sent: async () => ({ haptics: tally(codesOf(HAPTIC)), fx: tally(codesOf(FX)), late: game.late }),
    close,
  };
}
