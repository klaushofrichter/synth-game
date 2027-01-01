// The synth's side of the sound (assets/synth.js): booting, saving and going quiet, with a stand-in for the browser's
// audio worklet that keeps to emu/worklet.js's messages, and a save store that counts revisions as emu/persistence.js.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// @ts-ignore: a plain browser module of the game, with no types
import { Synth } from "../games/fm1-synth/assets/synth.js";

const FLASH = 1 << 20;
const entry = (id: string) => ({ id, name: id.toUpperCase(), package: `https://fw.test/${id}.fwsc` });
const tick = () => new Promise((r) => setTimeout(r, 0));

/** The machine in the worklet: what it was told, and its flash (one byte stands for the player's patch). */
let machine: { seq: number; paused: boolean; patch: number; pot: number | null } | null;
let sent: any[], hold: boolean, modules: (() => Promise<void>)[];
let port: { postMessage: (m: any) => void; onmessage: ((e: any) => void) | null };
const flash = (v: number) => { const f = new Uint8Array(FLASH); f[0] = v; return f; };
function boot(m: any) {
  // (sectors: 4 bytes of address, then the sector)
  machine = { seq: m.seq, paused: false, patch: m.sectors.byteLength ? new Uint8Array(m.sectors)[4] : 0, pot: null };
  port.onmessage?.({ data: { type: "booted", seq: m.seq, board: 0, base: flash(0), flash: flash(machine.patch) } });
}
let held: any = null;

beforeEach(() => {
  machine = null;
  held = null;
  sent = [];
  hold = false;
  modules = [];
  port = {
    onmessage: null,
    postMessage(m) {
      sent.push(m);
      setTimeout(() => {
        if (m.type === "boot") hold ? (held = m) : boot(m);
        else if (m.type === "cancel-boot") (held = null), (machine = null);
        else if (m.type === "snapshot") {
          if (machine && m.pause) machine.paused = true;
          port.onmessage?.({ data: { type: "snapshot", seq: m.seq, request: m.request, ...(machine ? { flash: flash(machine.patch) } : { unavailable: true }) } });
        } else if (m.type === "pot" && machine) machine.pot = m.value;
        else if (m.type === "resume" && machine) machine.paused = false;
      });
    },
  };
  vi.stubGlobal("AudioContext", class {
    state = "running";
    currentTime = 0;
    destination = {};
    createGain = () => ({ connect() {}, gain: { setTargetAtTime() {} } });
    audioWorklet = { addModule: () => (modules.shift() ?? (async () => {}))() };
    resume = async () => {};
    close = async () => {};
  });
  vi.stubGlobal("AudioWorkletNode", class { port = port; connect() {} disconnect() {} });
});
afterEach(() => vi.unstubAllGlobals());

function synth() {
  const said: string[] = [];
  const s: any = new Synth({ getContext: () => ({}) } as any, { base: "", onStatus: (state: string, text: string) => said.push(`${state}: ${text}`) });
  s.wasm = new ArrayBuffer(8);
  s.board = 0;
  const states = new Map<string, any>();
  s.saves = {
    entry: async () => null,
    load: async (hash: string) => states.get(hash) ?? null,
    save: async (r: any) => {
      if ((states.get(r.hash)?.revision ?? 0) !== r.revision) throw new Error("another tab changed this save");
      states.set(r.hash, { ...r, revision: r.revision + 1 });
      return r.revision + 1;
    },
  };
  s.download = async (e: any) => {
    if (e.id === "gone") throw Object.assign(new Error("GONE can't be downloaded"), { unavailable: true });
    return { bytes: new TextEncoder().encode(e.id), url: e.package };
  };
  return { s, said, states };
}

describe("the synth", () => {
  it("keeps what a firmware saves, also after Restart (E-039)", async () => {
    const { s, states } = synth();
    await s.play(entry("alpha"));
    const patch = () => [...states.values()][0].sectors[0]?.data[0];
    machine!.patch = 7;
    await s.play(entry("alpha")); // Restart: the patch saved just before is there
    expect(machine!.patch).toBe(7);
    machine!.patch = 8;
    await s.flush();
    expect(patch()).toBe(8); // and the next one is kept, too
    await s.play(entry("beta"));
    await s.play(entry("alpha"));
    expect(machine!.patch).toBe(8);
  });

  it("gives a new machine the MASTER knob as the panel shows it (E-039)", async () => {
    const { s } = synth();
    await s.play(entry("alpha"));
    await tick();
    expect(machine!.pot).toBe(null); // (at rest: the machine's own)
    s.setPot(300);
    await s.play(entry("beta"));
    await tick();
    expect(machine!.pot).toBe(300);
  });

  it("makes its sound once, for a firmware picked meanwhile too, and again after a failure (E-039)", async () => {
    const { s, said } = synth();
    modules = [() => Promise.reject(new Error("no answer"))];
    await s.play(entry("alpha"));
    expect(said.at(-1)).toBe("error: ALPHA: no answer");
    modules = [() => new Promise((r) => setTimeout(r, 20))];
    await Promise.all([s.play(entry("alpha")), s.play(entry("beta"))]);
    expect(said.at(-1)).toBe("running: BETA is running");
    expect(said.filter((x) => x.startsWith("error"))).toHaveLength(1);
  });

  it("does not play on when the next firmware can't be had (E-039)", async () => {
    const { s, said } = synth();
    await s.play(entry("alpha"));
    await s.play(entry("gone"));
    expect(said.at(-1)).toBe("error: GONE can't be downloaded");
    expect(machine!.paused).toBe(true);
    await s.play(entry("alpha"));
    expect(said.at(-1)).toBe("running: ALPHA is running");
    expect(machine!.paused).toBe(false);
  });

  it("goes quiet also while a firmware is on its way (E-039)", async () => {
    const { s, said } = synth();
    await s.play(entry("alpha"));
    hold = true;
    void s.play(entry("beta"));
    await vi.waitFor(() => expect(held).toBeTruthy());
    await s.quiet();
    expect(held).toBe(null); // the boot was called off
    expect(machine).toBe(null);
    expect(said.at(-1)).toBe("loading: Loading BETA…");
    hold = false;
    await s.play(entry("beta"));
    expect(said.at(-1)).toBe("running: BETA is running");
  });
});
