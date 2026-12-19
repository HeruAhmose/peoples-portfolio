import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const source = readFileSync(
  new URL("../client/public/trai-organism-v5.js", import.meta.url),
  "utf8"
);

type Frame = { opacity: number; clipPath?: string; transform?: string };
type Track = { frames: Frame[]; duration: number };

function loadAdapter(reducedMotion: boolean, script = source) {
  // Execute the real adapter's private functions, without starting its DOM boot
  // or changing the production exports. Fake WAAPI only records requested frames.
  const boot = script.indexOf("  function start() {");
  if (boot === -1) throw new Error("Portal boot boundary not found");
  const assign = vi.fn();
  const createElement = vi.fn(() => {
    throw new Error("Direct navigation must not create an overlay");
  });
  const window = {
    location: {
      href: "https://heruahmose.github.io/peoples-portfolio/",
      pathname: "/peoples-portfolio/",
      search: "",
      hash: "",
      assign,
    },
    matchMedia: () => ({ matches: reducedMotion }),
    addEventListener: vi.fn(),
    setTimeout,
    clearTimeout,
  };
  const context = createContext({
    URL,
    performance,
    window,
    document: {
      currentScript: {
        dataset: { traiWorld: "peoples", traiStatic: "true" },
        src: window.location.href + "trai-organism-v5.js",
      },
      hidden: false,
      createElement,
    },
  });
  const adapter = runInContext(
    script.slice(0, boot) +
      "\nreturn { playPortalBeat, transitionToWorld };\n})();",
    context
  ) as {
    playPortalBeat(overlay: object, arrival: boolean): Promise<void>;
    transitionToWorld(world: { id: string; url: string }): Promise<void>;
  };
  return { ...adapter, assign, createElement };
}

function recordTracks() {
  const tracks = new Map<string, Track>();
  const node = (name: string) => ({
    animate(frames: Frame[], { duration }: { duration: number }) {
      tracks.set(name, { frames, duration });
      return { finished: Promise.resolve() };
    },
  });
  return {
    tracks,
    overlay: {
      ...node("cover"),
      querySelector: (selector: string) =>
        node(selector.split(/__|--/).at(-1)!),
    },
  };
}

describe("public World Portal cue", () => {
  it("matches the outgoing end to the incoming start across all visible fields", async () => {
    const adapter = loadAdapter(false);
    const outgoing = recordTracks();
    const incoming = recordTracks();
    await adapter.playPortalBeat(outgoing.overlay, false);
    await adapter.playPortalBeat(incoming.overlay, true);

    for (const name of ["cover", "destination", "axis", "veil"]) {
      expect(outgoing.tracks.get(name)?.frames.at(-1)).toEqual(
        incoming.tracks.get(name)?.frames[0]
      );
    }
    expect(outgoing.tracks.get("cover")?.duration).toBe(670);
    expect(incoming.tracks.get("cover")?.duration).toBe(780);
    expect(incoming.tracks.get("cover")?.frames[0]).toEqual({
      opacity: 0.66,
      clipPath: "circle(150% at 50% 50%)",
    });
    expect(incoming.tracks.get("cover")?.frames.at(-1)?.opacity).toBe(0);
  });

  it("takes the exact registered route without constructing an overlay for reduced motion", async () => {
    const adapter = loadAdapter(true);
    await adapter.transitionToWorld({
      id: "bluegold",
      url: "https://heruahmose.github.io/blue-gold-daily/layers.html",
    });
    expect(adapter.createElement).not.toHaveBeenCalled();
    expect(adapter.assign).toHaveBeenCalledTimes(1);
    const target = new URL(adapter.assign.mock.calls[0]![0]);
    expect(target.origin + target.pathname).toBe(
      "https://heruahmose.github.io/blue-gold-daily/layers.html"
    );
    expect(target.searchParams.get("trai_from")).toBe("peoples");
    expect(target.searchParams.get("trai_to")).toBe("bluegold");
    expect(target.searchParams.get("trai_v")).toBe("5.2");
  });
});
