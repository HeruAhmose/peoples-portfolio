import { useEffect, useId, useState } from "react";
import type { CSSProperties } from "react";
import "./portfolio-scene.css";

const base = import.meta.env.BASE_URL;
const studio = "https://heruahmose.github.io/trai-portfolio/studio/index.html#";

const scenes = {
  materials: {
    title: "Follow the grain",
    steps: [
      ["Mineral", "Quartz reference photograph", "quartz", "52% 50%"],
      [
        "Substrate",
        "Hemp-derived carbon matrix · proposed",
        "tamerian",
        "36% 68%",
      ],
      [
        "Interface",
        "Coupling interface · concept, not a measured result",
        "tamerian",
        "76% 53%",
      ],
    ],
    source: "quartz",
    study: "tamerian",
  },
  community: {
    title: "Cross the access gap",
    steps: [
      ["A task", "A resident brings a job application.", "study", "24% 52%"],
      [
        "A guide",
        "A proposed digital navigator sits alongside.",
        "bridge",
        "54% 49%",
      ],
      [
        "A handoff",
        "The resident keeps control of the application.",
        "bridge",
        "70% 50%",
      ],
    ],
    source: "study",
    study: "bridge",
  },
  research: {
    title: "Bring the evidence into focus",
    steps: [
      ["Question", "Start with a mechanism to explain.", "optic", "36% 50%"],
      ["Model", "Check what the numerical model predicts.", "optic", "53% 49%"],
      [
        "Measurement",
        "Independent physical evidence is still required.",
        "optic",
        "68% 50%",
      ],
    ],
    source: "optic",
  },
  gallery: {
    title: "Set the project lens",
    steps: [
      ["Hardware", "Materials and instruments", "board", "28% 48%"],
      ["Intelligence", "Cybersecurity and decision support", "helm", "62% 47%"],
      [
        "Access",
        "Digital equity and community infrastructure",
        "bridge",
        "68% 48%",
      ],
    ],
    source: "board",
  },
  timeline: {
    title: "Read the archive",
    steps: [
      [
        "Track",
        "Kannapolis track archive",
        "media/founder/track/kannapolis-relay.webp",
        "50% 48%",
      ],
      [
        "Football",
        "Kannapolis American football archive",
        "media/founder/football/kannapolis-action.webp",
        "48% 48%",
      ],
      [
        "Present",
        "Jonathan Peoples · founder portrait",
        "media/founder/hero/founder-present-portrait.webp",
        "50% 39%",
      ],
    ],
    source: "ridge",
  },
} as const;

type Scene = keyof typeof scenes;
const galleryLenses = ["materials", "cybersecurity", "equity"] as const;
const galleryStudies = ["helm", "califia", "bridge"] as const;
type GalleryLens = (typeof galleryLenses)[number];
const concept = new Set(["tamerian", "bridge", "helm"]);

export function PortfolioScene({
  scene,
  onGalleryLens,
}: {
  scene: Scene;
  onGalleryLens?: (lens: GalleryLens) => void;
}) {
  const heading = useId();
  const group = useId();
  const [requested, setRequested] = useState(0);
  const [visited, setVisited] = useState([0]);
  const [decoded, setDecoded] = useState<string[]>([]);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [frame, setFrame] = useState({ active: 0, underlay: 0 });
  const { active: step, underlay } = frame;
  const record = scenes[scene];
  const pending = record.steps[requested][2];
  const [, caption, image] = record.steps[step];
  const illustrated = concept.has(image);
  const study =
    scene === "gallery"
      ? galleryStudies[step]
      : "study" in record
        ? record.study
        : null;
  const failed = unavailable.includes(pending) && !decoded.includes(pending);

  useEffect(() => {
    if (!decoded.includes(pending)) return;
    setFrame(previous =>
      previous.active === requested
        ? previous
        : { active: requested, underlay: previous.active }
    );
  }, [decoded, pending, requested]);

  const candidates = Array.from(new Set(visited.map(i => record.steps[i][2])));

  return (
    <section
      className="portfolio-scene"
      data-portfolio-scene={scene}
      data-frame={step}
      aria-labelledby={heading}
    >
      <figure>
        <div className="portfolio-scene-frame">
          {candidates.map(asset => {
            const archive = asset.startsWith("media/");
            const painted = concept.has(asset);
            const src = archive
              ? base + asset
              : painted
                ? base + "studio/" + asset + ".webp"
                : base + "photography/" + asset + "-960.webp";
            const srcSet =
              archive || painted
                ? undefined
                : [960, 1920, 3840]
                    .map(
                      width =>
                        base +
                        "photography/" +
                        asset +
                        "-" +
                        width +
                        ".webp " +
                        width +
                        "w"
                    )
                    .join(", ");
            const layer =
              asset === image
                ? "active"
                : asset === record.steps[underlay][2]
                  ? "underlay"
                  : "standby";
            const frameIndex =
              layer === "active"
                ? step
                : layer === "underlay"
                  ? underlay
                  : requested;
            const focus = record.steps[frameIndex][3];
            return (
              <img
                key={asset}
                data-scene-layer={layer}
                style={
                  {
                    "--scene-focus": focus,
                    "--scene-scale": 1 + frameIndex * 0.11,
                  } as CSSProperties
                }
                src={src}
                srcSet={srcSet}
                sizes="(min-width: 1100px) 60vw, 100vw"
                alt=""
                decoding="async"
                onLoad={event => {
                  const target = event.currentTarget;
                  void target.decode().then(
                    () =>
                      setDecoded(all =>
                        all.includes(asset) ? all : [...all, asset]
                      ),
                    () =>
                      setUnavailable(all =>
                        all.includes(asset) ? all : [...all, asset]
                      )
                  );
                }}
                onError={() =>
                  setUnavailable(all =>
                    all.includes(asset) ? all : [...all, asset]
                  )
                }
              />
            );
          })}
          <span className="portfolio-scene-matte" aria-hidden="true" />
          {scene === "community" && (
            <svg
              className="portfolio-scene-bridge"
              viewBox="0 0 480 124"
              aria-hidden="true"
            >
              <path
                className="portfolio-scene-bank"
                d="M22 105h63V82h47m216 0h43v23h67"
              />
              <path
                className="portfolio-scene-span"
                pathLength="1"
                d="M130 82h110m0 0h110M129 83c26 0 51-62 111-62s87 62 111 62"
              />
              <path
                className="portfolio-scene-ties"
                pathLength="1"
                d="M153 82V73m29 9V45m29 37V27m29 55V21m29 61V27m29 55V45m29 37V73"
              />
              <circle cx="129" cy="82" r="6" />
              <circle
                className="portfolio-scene-crossing"
                cx="350"
                cy="82"
                r="6"
              />
            </svg>
          )}
          {scene === "research" && (
            <span className="portfolio-scene-aperture" aria-hidden="true" />
          )}
          {scene === "materials" && (
            <svg
              className="portfolio-scene-grain"
              viewBox="0 0 480 230"
              aria-hidden="true"
            >
              <path d="M37 181h58l87-96h95l45-46h118M41 199h65l86-96h99l45-46h104M48 215h74l87-96h94l45-46h88" />
              <path
                className="portfolio-scene-interface"
                d="M35 163h49l88-95h90l46-46h130"
              />
            </svg>
          )}
          <span className="portfolio-scene-index" aria-hidden="true">
            0{step + 1} / 03
          </span>
          <h2 id={heading}>{record.title}</h2>
        </div>
        <figcaption>
          <span aria-live="polite" aria-atomic="true">
            {failed
              ? "This frame did not load. The previous view is still shown."
              : caption}
            {!failed && illustrated ? " · AI concept" : ""}
          </span>
          {scene === "community" && (
            <span>Illustrative scenario · proposed Concord pilot</span>
          )}
        </figcaption>
      </figure>
      <fieldset>
        <legend className="sr-only">Choose a scene</legend>
        {record.steps.map(([label], i) => (
          <label key={label}>
            <input
              name={group}
              type="radio"
              checked={requested === i}
              onChange={() => {
                setVisited(prior =>
                  prior.includes(i) ? prior : [...prior, i]
                );
                setRequested(i);
              }}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className="portfolio-scene-origin">
        {scene !== "timeline" && (scene !== "gallery" || !illustrated) && (
          <a href={base + "photography/credits.html#" + record.source}>
            Photo credit
          </a>
        )}
        {study && <a href={studio + study}>View the studio study ↗</a>}
        {scene === "research" && (
          <a href="#aether-genesis">Open Aether Genesis ↓</a>
        )}
        {scene === "gallery" && onGalleryLens && (
          <button
            type="button"
            onClick={() => onGalleryLens(galleryLenses[requested])}
          >
            Show these projects ↓
          </button>
        )}
        {scene === "timeline" && (
          <a href={base + "#founder-archive"}>Open the founder archive ↗</a>
        )}
      </div>
    </section>
  );
}
