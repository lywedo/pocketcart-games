#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Writes src/defs.inc from the contract headers. Run it by hand after a header changes; --check only compares.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, "defs.inc");
const HEADERS = ["pcart.h", "core.h", "tune.h", "scene.h", "gfx_spr.h", "game.h"];
const PLAIN = /^[\s\d()+\-*<>|&~]+$/;

function fail(message) {
  console.error(`make-defs: ${message}`);
  process.exit(1);
}

const known = new Map();

function value(text) {
  const filled = text
    .replace(/\b0x[0-9a-f]+\b/gi, (n) => String(parseInt(n, 16)))
    .replace(/\b[A-Za-z_]\w*\b/g, (name) => (known.has(name) ? String(known.get(name)) : name));
  if (!PLAIN.test(filled)) return null;
  return Function(`"use strict"; return (${filled});`)();
}

function keep(name, number, file) {
  if (known.has(name)) fail(`${file}: ${name} has two meanings`);
  known.set(name, number);
  return `${name} = ${number}\n`;
}

function read(file) {
  const text = readFileSync(join(SRC, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
  let out = "";
  for (const [, define, body, list] of text.matchAll(/^#define[ \t]+(\w+)[ \t]+(.+)$|\benum\s*\{([^}]*)\}/gm)) {
    if (define) {
      const number = value(body);
      if (number !== null) out += keep(define, number, file);
      continue;
    }
    let next = 0;
    for (const entry of list.split(",").map((e) => e.trim()).filter(Boolean)) {
      const [name, set] = entry.split("=").map((e) => e.trim());
      if (set !== undefined) next = value(set);
      if (next === null) fail(`${file}: the value of ${name} is not a number`);
      out += keep(name, next++, file);
    }
  }
  return `\n; ${file}\n${out}`;
}

const text = `; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Written by src/make-defs.mjs from the contract headers. Do not edit.
${HEADERS.map(read).join("")}`;

if (process.argv[2] === "--check") {
  if (readFileSync(OUT, "utf8") !== text) fail("src/defs.inc is older than the headers; run node src/make-defs.mjs");
  console.log("make-defs: src/defs.inc agrees with the headers");
} else {
  writeFileSync(OUT, text);
  console.log(`make-defs: ${known.size} names`);
}
