export default function LivingBlueprint() {
  return (
    <section
      aria-labelledby="living-blueprint-title"
      data-living-blueprint="r19"
      className="relative isolate overflow-hidden border-y border-amber-200/20 bg-[#101514] text-[#f5f0e5]"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 lg:grid-cols-2 lg:px-14 lg:py-24">
        <div className="self-center">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-amber-200">
            HeruAhmose Studios · The Living Blueprint
          </p>
          <h2
            id="living-blueprint-title"
            className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Aether Genesis
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed">
            Recover the inheritance. Investigate the blueprint. Build what
            comes next.
          </p>
          <p className="mt-5 max-w-xl border-l border-amber-200/45 pl-4 text-sm leading-relaxed text-[#e5ded0]">
            A computational research laboratory in development, connecting
            materials modeling, numerical experiments and scientific
            visualization with the founder's wider body of work.
          </p>
        </div>
        <div className="grid content-center gap-4">
          <div className="border border-amber-200/20 p-5">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-200">
              Model
            </p>
            <p className="mt-2 text-lg">Computational investigation</p>
          </div>
          <div className="border border-amber-200/20 p-5">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-200">
              Visualize
            </p>
            <p className="mt-2 text-lg">Reproducible digital scenes</p>
          </div>
          <div className="border border-amber-200/20 p-5">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-200">
              Validate
            </p>
            <p className="mt-2 text-lg">Physical validation remains open.</p>
          </div>
          <p
            data-aether-evidence-boundary="true"
            className="text-sm leading-relaxed text-[#e5ded0]"
          >
            Digital research and visualization are not evidence of a built
            physical facility or measured material performance. Private
            research artifacts are not published here.
          </p>
        </div>
      </div>
    </section>
  );
}
