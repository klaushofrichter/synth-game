// The front panel as the board draws it (assets/synth.js), with the emulator's own panel code and a canvas that only
// takes notes. The emulator draws the panel only when something on it changed and says so with no picture (E-038).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error: a plain module, shared with the build script
import { EMU } from "../scripts/emu-source.mjs";
// @ts-ignore: a plain browser module of the game, with no types
import { Synth } from "../games/fm1-synth/assets/synth.js";

let drawn: { pixels: Uint8ClampedArray; width: number; height: number }[];
let synth: any;

beforeEach(async () => {
  vi.stubGlobal("ImageData", function (this: any, data: Uint8ClampedArray, width: number, height: number) { Object.assign(this, { data, width, height }); });
  drawn = [];
  const canvas = { width: 0, height: 0, getContext: () => ({ putImageData: (i: any) => drawn.push({ pixels: i.data.slice(), width: i.width, height: i.height }) }) };
  synth = new Synth(canvas, { base: "" });
  synth.ui = (await WebAssembly.instantiate(readFileSync(`${EMU}fm1_web.wasm`), { env: { fm1_jit_compile: () => 0 } })).instance.exports;
});
afterEach(() => vi.unstubAllGlobals());

/** A panel fills its whole canvas; the emulator's memory, taken for a picture, has holes. */
const solid = (p: Uint8ClampedArray) => p.length > 0 && p.every((v, i) => i % 4 !== 3 || v === 255);

describe("the front panel", () => {
  for (const [board, name] of [[0, "FM-1"], [1, "SMK-37"]] as const) {
    it(`${name}: a frame that changes nothing leaves the picture as it is`, () => {
      synth.setBoard(board);
      synth.draw();
      const leds = new Float32Array(41);
      for (let i = 0; i < 3; i++) {
        synth.frame = { lcd: null, leds, pads: null }; // the machine's next frame, the same as before
        synth.dirty = true;
        synth.draw();
      }
      expect(drawn.length).toBe(1);
      expect(drawn.every((d) => solid(d.pixels))).toBe(true);
      synth.down[20] = 1; // a key held: drawn again
      synth.dirty = true;
      synth.draw();
      expect(drawn.length).toBe(2);
      expect(solid(drawn[1].pixels)).toBe(true);
    });
  }

  it("a picture the browser lost is drawn again, though nothing on it changed", () => {
    synth.setBoard(0);
    synth.draw();
    synth.redraw();
    synth.draw();
    expect(drawn.length).toBe(2);
    expect(drawn[1].pixels).toEqual(drawn[0].pixels);
  });
});
