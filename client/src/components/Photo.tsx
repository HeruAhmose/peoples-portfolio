const subjects = {
  optic: "Microscope objective lenses",
  quartz: "Close view of quartz crystals",
  study: "A reading room in natural light",
  board: "Detail of a computer motherboard",
  ridge: "Mountain ridges at dusk",
} as const;
const studies = {
  tamerian: [
    "01",
    "Tamerian Materials",
    "A dark layered sample held on a brass microscope stage, its torn edge lit from the side.",
  ],
  bridge: [
    "04",
    "TechBridge",
    "An imagined library session with a woman using a laptop and a navigator seated beside her.",
  ],
  helm: [
    "02",
    "Tamerian Helm",
    "The imagined Helm with green crystal points and a V-shaped brass rim on a workbench.",
  ],
} as const;
type Study = keyof typeof studies;
const edition =
  "https://heruahmose.github.io/trai-portfolio/studio/index.html#";
export function StudioPlate({
  id,
  lazy = false,
}: {
  id: Study;
  lazy?: boolean;
}) {
  const [number, title, alt] = studies[id];
  return (
    <a
      className="studio-plate"
      href={edition + id}
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src={import.meta.env.BASE_URL + "studio/" + id + ".webp"}
        data-studio={id}
        sizes="100vw"
        srcSet={
          import.meta.env.BASE_URL +
          "studio/" +
          id +
          ".webp 1672w, " +
          import.meta.env.BASE_URL +
          "studio/" +
          id +
          "-uhd.webp 3840w"
        }
        width={1672}
        height={941}
        loading={lazy ? "lazy" : "eager"}
        decoding="async"
        alt={alt}
      />
      <span className="studio-meta">
        <span>
          {number} / {title} · AI concept
        </span>
        <b>View study ↗</b>
      </span>
    </a>
  );
}
type Plate = keyof typeof subjects;
type Props = {
  study?: Study;
  name: Plate;
  mode?: "still" | "backdrop";
  lazy?: boolean;
};

export function Photo({ name, study, mode = "still", lazy = false }: Props) {
  const root = import.meta.env.BASE_URL + "photography/";
  const file = (width: number) => root + name + "-" + width + ".webp";
  return (
    <figure
      className={
        "editorial-photo photo-" + mode + (study ? " studio-reference" : "")
      }
    >
      {study && <StudioPlate id={study} lazy={lazy} />}
      <img
        data-photo={name}
        width={3840}
        height={2160}
        alt=""
        src={file(1920)}
        srcSet={[960, 1920, 3840].map(w => file(w) + " " + w + "w").join(", ")}
        sizes={
          study
            ? "74px"
            : mode === "backdrop"
              ? "max(100vw, 178vh, 1100px)"
              : "100vw"
        }
        loading={lazy ? "lazy" : "eager"}
        fetchPriority={lazy ? "auto" : "high"}
        decoding="async"
      />
      <figcaption>
        {subjects[name]} ·{" "}
        <a
          href={root + "credits.html#" + name}
          target="_blank"
          rel="noopener noreferrer"
        >
          Photo credit
        </a>
        {" · "}
        <a
          href={
            "https://heruahmose.github.io/trai-portfolio/photography/story.html#" +
            name
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          4K story
        </a>
        {!study && mode === "still" && (
          <>
            {" · "}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={edition + "tamerian"}
            >
              Design studies
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
