import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { useAudioSystem } from "../client/src/hooks/useAudioSystem";

const fakeReact = vi.hoisted(() => ({
  cells: [] as unknown[],
  cursor: 0,
  cleanup: undefined as undefined | (() => void),
}));

vi.mock("react", () => ({
  useRef: (initial: unknown) => {
    const i = fakeReact.cursor++;
    return (fakeReact.cells[i] ??= { current: initial });
  },
  useState: (initial: unknown) => {
    const i = fakeReact.cursor++;
    if (i >= fakeReact.cells.length) fakeReact.cells[i] = initial;
    return [
      fakeReact.cells[i],
      (value: unknown) => {
        fakeReact.cells[i] = value;
      },
    ];
  },
  useCallback: (fn: unknown) => fn,
  useEffect: (fn: () => () => void) => {
    fakeReact.cleanup = fn();
  },
}));

// These inert objects record graph connectivity only, never instantiate
// WebAudio, calculate waveforms, synthesize or play audio.
class FakeNode {
  linked = new Set<unknown>();
  gain = {
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  frequency = {
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  connect = (target: unknown) => {
    this.linked.add(target);
  };
  disconnect = () => {
    this.linked.clear();
  };
  start = vi.fn();
  stop = vi.fn();
}

class FakeContext {
  static all: FakeContext[] = [];
  static nextState = "running";
  destination = {};
  state = FakeContext.nextState;
  currentTime = 0;
  gains: FakeNode[] = [];
  oscillators: FakeNode[] = [];
  resolveResume?: () => void;
  rejectResume?: () => void;
  constructor() {
    FakeContext.all.push(this);
  }
  createGain() {
    const node = new FakeNode();
    this.gains.push(node);
    return node;
  }
  createOscillator() {
    const node = new FakeNode();
    this.oscillators.push(node);
    return node;
  }
  createBiquadFilter() {
    return new FakeNode();
  }
  resume() {
    return new Promise<void>((resolve, reject) => {
      this.resolveResume = () => {
        this.state = "running";
        resolve();
      };
      this.rejectResume = () => reject(new Error("synthetic"));
    });
  }
  close = vi.fn(async () => {
    this.state = "closed";
  });
}

function render() {
  fakeReact.cursor = 0;
  return useAudioSystem();
}

function cueCallbacks(hook: ReturnType<typeof useAudioSystem>) {
  return [
    hook.playBootUpSound,
    hook.playSectionTransition,
    hook.playClickSound,
    hook.playHoverSound,
    hook.playSuccessSound,
    hook.playErrorSound,
  ];
}

beforeEach(() => {
  fakeReact.cells = [];
  fakeReact.cleanup = undefined;
  FakeContext.all = [];
  FakeContext.nextState = "running";
  vi.stubGlobal("window", { AudioContext: FakeContext });
});

afterEach(() => vi.unstubAllGlobals());

describe("native sound consent graph (inert callbacks)", () => {
  it("starts off and no callback creates a context before opt-in, including reload", async () => {
    let hook = render();
    expect(hook.isMuted).toBe(true);
    await Promise.all(cueCallbacks(hook).map(fn => fn()));
    expect(FakeContext.all).toHaveLength(0);
    hook.toggleMute();
    expect(render().isMuted).toBe(false);
    fakeReact.cleanup?.();
    fakeReact.cells = [];
    hook = render();
    expect(hook.isMuted).toBe(true);
    expect(FakeContext.all).toHaveLength(1);
  });

  it("routes the existing confirmation and all six cue routes through only one revocable output", async () => {
    render().toggleMute();
    const hook = render();
    const ctx = FakeContext.all[0];
    await Promise.all(cueCallbacks(hook).map(fn => fn()));
    const output = ctx.gains[0];
    expect(ctx.gains).toHaveLength(8);
    expect(ctx.gains.filter(node => node.linked.has(ctx.destination))).toEqual([
      output,
    ]);
    expect(ctx.gains.slice(1).every(node => node.linked.has(output))).toBe(
      true
    );
    expect(output.gain.value).toBe(1);
    hook.toggleMute();
    // Immediate invocation, before the state render: physically disconnected.
    expect(output.gain.value).toBe(0);
    expect(output.linked.size).toBe(0);
    expect(ctx.close).toHaveBeenCalledOnce();
    expect(render().isMuted).toBe(true);
  });

  it("invalidates saved callbacks immediately and after a subsequent opt-in", async () => {
    render().toggleMute();
    const enabled = render();
    const saved = cueCallbacks(enabled);
    const first = FakeContext.all[0];
    const before = first.oscillators.length;
    enabled.toggleMute();
    await Promise.all(saved.map(fn => fn()));
    expect(first.oscillators).toHaveLength(before);
    expect(FakeContext.all).toHaveLength(1);
    render().toggleMute();
    const second = FakeContext.all[1];
    expect(second).not.toBe(first);
    const newBefore = second.oscillators.length;
    await Promise.all(saved.map(fn => fn()));
    expect(second.oscillators).toHaveLength(newBefore);
    await render().playSectionTransition();
    expect(second.oscillators.length).toBeGreaterThan(newBefore);
    expect(first.gains[0].linked.size).toBe(0);
  });

  it("does not reanimate a pending, cancelled resume or mutate the replacement", async () => {
    FakeContext.nextState = "suspended";
    render().toggleMute();
    const first = FakeContext.all[0];
    expect(first.resolveResume).toBeTypeOf("function");
    render().toggleMute();
    expect(first.gains[0].linked.size).toBe(0);
    FakeContext.nextState = "running";
    render().toggleMute();
    const second = FakeContext.all[1];
    first.resolveResume?.();
    await Promise.resolve();
    expect(render().isMuted).toBe(false);
    expect(first.gains[0].linked.size).toBe(0);
    expect(second.gains[0].linked.has(second.destination)).toBe(true);
  });

  it("a rejected obsolete resume cannot disable a newly opted-in context", async () => {
    FakeContext.nextState = "suspended";
    render().toggleMute();
    const old = FakeContext.all[0];
    render().toggleMute();
    FakeContext.nextState = "running";
    render().toggleMute();
    const replacement = FakeContext.all[1];
    old.rejectResume?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(render().isMuted).toBe(false);
    expect(replacement.gains[0].linked.has(replacement.destination)).toBe(true);
    expect(old.gains[0].linked.size).toBe(0);
  });

  it("two rapid calls of the same toggle revoke consent before React rerenders", () => {
    const toggle = render().toggleMute;
    toggle();
    toggle();
    expect(FakeContext.all).toHaveLength(1);
    expect(FakeContext.all[0].gains[0].linked.size).toBe(0);
    expect(render().isMuted).toBe(true);
  });

  it("preserves existing navigation scheduling only during explicit pending consent", async () => {
    FakeContext.nextState = "suspended";
    render().toggleMute();
    const hook = render();
    const ctx = FakeContext.all[0];
    const before = ctx.oscillators.length;
    await hook.playSectionTransition();
    expect(ctx.oscillators.length).toBe(before + 2);
    hook.toggleMute();
    expect(ctx.gains[0].linked.size).toBe(0);
    ctx.resolveResume?.();
    await Promise.resolve();
    expect(render().isMuted).toBe(true);
    expect(ctx.gains[0].linked.size).toBe(0);
  });

  it("fails closed on a rejected current resume", async () => {
    FakeContext.nextState = "suspended";
    render().toggleMute();
    const ctx = FakeContext.all[0];
    ctx.rejectResume?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(render().isMuted).toBe(true);
    expect(ctx.gains[0].linked.size).toBe(0);
  });

  it("fails closed when WebAudio construction is unavailable", () => {
    vi.stubGlobal("window", {});
    expect(() => render().toggleMute()).not.toThrow();
    expect(render().isMuted).toBe(true);
    expect(FakeContext.all).toHaveLength(0);
  });

  it("revokes on unmount and prevents an earlier callback from opening a new graph", async () => {
    render().toggleMute();
    const hook = render();
    const ctx = FakeContext.all[0];
    const saved = cueCallbacks(hook);
    fakeReact.cleanup?.();
    const before = ctx.oscillators.length;
    await Promise.all(saved.map(fn => fn()));
    expect(ctx.gains[0].linked.size).toBe(0);
    expect(ctx.oscillators).toHaveLength(before);
    expect(FakeContext.all).toHaveLength(1);
  });

  it("binds visual and accessible state to the same muted state in the actual entry point", () => {
    const app = readFileSync(
      new URL("../client/src/App.tsx", import.meta.url),
      "utf8"
    );
    const navigation = readFileSync(
      new URL("../client/src/components/Navigation.tsx", import.meta.url),
      "utf8"
    );
    expect(app).toContain("audioEnabled={!isMuted}");
    expect(app).toContain("onAudioToggle={toggleMute}");
    expect(navigation).toContain("aria-pressed={audioEnabled}");
    expect(navigation).toContain(
      'data-peoples-sound={audioEnabled ? "on" : "off"}'
    );
    expect(navigation).toContain(
      'aria-label={audioEnabled ? "Mute audio" : "Enable audio"}'
    );
  });
});
