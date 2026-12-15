const artwork = `${import.meta.env.BASE_URL}media/cinematic/peoples-living-blueprint-r19.webp`;

export default function LivingBlueprint() {
  return (
    <section
      aria-labelledby="living-blueprint-title"
      className="relative isolate overflow-hidden border-y border-amber-200/20 bg-[#101514] text-[#f5f0e5]"
    >
      <div className="mx-auto max-w-[1600px] lg:grid">
        <div className="relative z-10 px-6 py-12 lg:col-start-1 lg:row-start-1 lg:self-center lg:px-14">
          <div className="max-w-xl lg:max-w-[38%]">
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-amber-200">
              HeruAhmose Studios · Chapter 01
            </p>
            <h2
              id="living-blueprint-title"
              className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
            >
              The Living Blueprint
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-[#f5f0e5]">
              Recover the inheritance. Investigate the blueprint. Build what
              comes next.
            </p>
            <p className="mt-5 max-w-md border-l border-amber-200/45 pl-4 text-sm leading-relaxed text-[#e5ded0]">
              Service, research and invention converge in a connected body of
              work. The founder archive below preserves the distinction between
              the documented journey and imagined futures.
            </p>
          </div>
        </div>
        <figure
          data-living-blueprint="r19"
          className="relative lg:col-start-1 lg:row-start-1 lg:self-start"
        >
          <div className="relative">
            <img
              src={artwork}
              alt="Imagined brick-and-timber workshop with drafting notebook, brass compass, plant fibers and material studies in warm daylight"
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#101514] via-[#101514]/55 to-transparent lg:block"
            />
          </div>
          <figcaption className="border-t border-amber-200/20 bg-[#101514] px-6 py-4 text-sm leading-relaxed text-[#e5ded0] lg:px-14">
            AI-generated editorial concept — not a photograph of the founder's
            workshop, original research records, or measured specimens.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
