import { Photo } from "@/components/Photo";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center px-[7vw] pt-24 pb-36">
      <Photo name="ridge" mode="backdrop" />
      <div className="relative z-10 max-w-lg">
        <p className="mb-4 font-mono text-xs tracking-[0.18em] text-[#f2cf8b]">
          404 &nbsp; / &nbsp; JONATHAN PEOPLES
        </p>
        <h1 className="text-5xl text-[#fff8ef] sm:text-7xl">Page not found</h1>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-[#f6f1e8]">
          This link may have changed. You can find Jonathan’s work in the
          project gallery or return to his portfolio.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="bg-[#eed096] px-5 py-3 text-[#0d1216] hover:bg-[#ffe2a6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Return home
          </button>
          <button
            type="button"
            onClick={() => setLocation("/gallery")}
            className="border border-white/70 bg-black/40 px-5 py-3 text-white hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Project gallery
          </button>
        </div>
      </div>
    </section>
  );
}
