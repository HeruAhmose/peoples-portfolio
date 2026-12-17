import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  CardFlip3D,
  FloatingBubbles,
  ParallaxSection,
  ScrollReveal,
  StaggerItem,
  StaggerReveal,
} from "@/components/AdvancedVisualEffects";
import { usePortfolioAnalytics } from "@/hooks/usePortfolioAnalytics";
import AboutMeSection from "@/components/AboutMeSection";
import FounderMediaJourney from "@/components/FounderMediaJourney";
import {
  TAMERIAN_PATENT,
  TECHBRIDGE_ROLLOUT,
  TECHBRIDGE_SPAN_IMPACT_URL,
} from "@shared/siteFacts";
import { PUBLIC_WORLD_URLS } from "@shared/publicWorlds";

interface HomeProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

const SOVEREIGNTY_DOCTRINE =
  "TRAI is one living Sovereignty Stack expressed through seven independently viable, mutually reinforcing organs.";

export default function Home({ activeSection, onNavigate }: HomeProps) {
  const { logSectionView } = usePortfolioAnalytics();
  useEffect(() => {
    logSectionView("home");
  }, [logSectionView]);

  return (
    <div className="min-h-screen flex flex-col">
      <section className="portrait-lead">
        <div>
          <p className="portrait-credit">Salisbury, North Carolina</p>
          <h1>
            Jonathan <em>Peoples</em>
          </h1>
          <p className="portrait-role">Navy veteran · Founder · Inventor</p>
          <p>
            From the football field in Kannapolis to service in the U.S. Navy,
            Jonathan learned to ask who depends on the person beside them. Today
            that question follows him into the lab and the neighborhood help
            desk.
          </p>
          <nav aria-label="Explore Jonathan’s work">
            <button type="button" onClick={() => onNavigate("materials")}>
              Explore materials science
            </button>
            <button type="button" onClick={() => onNavigate("research")}>
              View research
            </button>
            <a
              className="portfolio-studies"
              href="https://heruahmose.github.io/trai-portfolio/studio/index.html#helm"
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore the research artwork ↗
            </a>
          </nav>
          <details open>
            <summary>How the ventures connect</summary>
            <p>
              {SOVEREIGNTY_DOCTRINE} The Mandate of Mistrust keeps that organism
              inspectable, evidence-bounded, human-authorized, and open to
              reversible intervention.
            </p>
          </details>
        </div>
        <figure>
          <img
            src={
              import.meta.env.BASE_URL +
              "media/founder/hero/founder-present-portrait.webp"
            }
            alt="Jonathan Peoples by a window"
            width={1024}
            height={1535}
            fetchPriority="high"
          />
        </figure>
      </section>
      <nav className="thread" aria-label="Field notes">
        <div className="thread-head">
          <p>From the bench to the neighborhood</p>
          <a href="https://heruahmose.github.io/trai-portfolio/studio/index.html#mobility">
            Follow the delivery ↗
          </a>
        </div>
        <div className="thread-cut">
          <a
            className="thread-link"
            href={import.meta.env.BASE_URL + "materials"}
          >
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "studio/tamerian.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "studio/tamerian.webp 1672w, " +
                import.meta.env.BASE_URL +
                "studio/tamerian-uhd.webp 3840w"
              }
            />
            <span>
              <small>Under the lens</small>
              <strong>Materials</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a
            className="thread-link"
            href={import.meta.env.BASE_URL + "research"}
          >
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "studio/helm.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "studio/helm.webp 1672w, " +
                import.meta.env.BASE_URL +
                "studio/helm-uhd.webp 3840w"
              }
            />
            <span>
              <small>Ask the question</small>
              <strong>Research lab</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a
            className="thread-link"
            href={import.meta.env.BASE_URL + "community"}
          >
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "studio/bridge.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "studio/bridge.webp 1672w, " +
                import.meta.env.BASE_URL +
                "studio/bridge-uhd.webp 3840w"
              }
            />
            <span>
              <small>Beside a neighbor</small>
              <strong>Community</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
        </div>
      </nav>

      <AboutMeSection />
      <FounderMediaJourney />

      {/* Portfolio Sections Preview — parallax + 3D flip nodes */}
      <section className="container mx-auto px-4 py-16 md:py-20">
        <ParallaxSection className="py-2" intensity={28}>
          <div className="relative">
            <FloatingBubbles className="rounded-[2rem] opacity-90" />
            <ScrollReveal>
              <p className="font-hero-display text-center text-[11px] font-semibold tracking-[0.28em] text-muted-foreground mb-10 md:text-xs">
                SECTOR MAP /// SELECT NODE
              </p>
            </ScrollReveal>
            <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {[
                {
                  id: "califia",
                  title: "Queen Califia CyberAI",
                  description:
                    "Sovereign cybersecurity intelligence — human-authority command architecture",
                  icon: "◉",
                  externalUrl: PUBLIC_WORLD_URLS.queenCalifia,
                },
                {
                  id: "gallery",
                  title: "3D Project Gallery",
                  description:
                    "Flip cards, live search, category filters, and three sort modes — six builds",
                  icon: "⎔",
                },
                {
                  id: "timeline",
                  title: "Founder Journey",
                  description:
                    "Kannapolis football → Navy service → materials → cyber → community systems",
                  icon: "◐",
                },
                {
                  id: "materials",
                  title: "Tamerian Materials",
                  description:
                    "Where carbon meets crystal — hemp-carbon matrices, harvesting & quantum sensing",
                  icon: "◆",
                },
                {
                  id: "community",
                  title: "TechBridge Collective",
                  description:
                    "Planned Triangle Digital Navigator hub model — designed, not yet operating",
                  icon: "◇",
                },
                {
                  id: "research",
                  title: "Research Lab",
                  description: "AMC preprint, claims, and experimental framing",
                  icon: "◈",
                },
              ].map(section => (
                <CardFlip3D
                  key={section.id}
                  className="min-h-[220px]"
                  ariaLabel={`Open ${section.title}`}
                  onActivate={() => {
                    if ("externalUrl" in section && section.externalUrl) {
                      window.open(
                        section.externalUrl,
                        "_blank",
                        "noopener,noreferrer"
                      );
                      return;
                    }
                    onNavigate(section.id);
                  }}
                  front={
                    <div className="cyber-panel--subtle sector-node-card flex h-full min-h-[220px] flex-col rounded-xl p-6 text-left">
                      <div className="mb-4 font-display text-3xl text-primary/90">
                        {section.icon}
                      </div>
                      <h3 className="font-display mb-2 text-sm font-semibold tracking-wide text-foreground md:text-base">
                        {section.title}
                      </h3>
                      <p className="text-left text-xs leading-relaxed text-muted-foreground md:text-sm">
                        {section.description}
                      </p>
                    </div>
                  }
                  back={
                    <div className="cyber-panel--subtle flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border-primary/35 bg-card/90 p-6 text-center shadow-[inset_0_0_40px_oklch(0.65_0.25_45/0.06)]">
                      <p className="font-mono text-[10px] tracking-[0.35em] text-primary">
                        ENTER NODE
                      </p>
                      <p className="font-display mt-3 text-sm font-semibold text-foreground">
                        {section.title}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Hover to preview · Click or Enter to open
                      </p>
                    </div>
                  }
                />
              ))}
            </div>
          </div>
        </ParallaxSection>
      </section>

      {/* Featured Content */}
      <section className="container mx-auto border-t border-cyan-500/15 px-4 py-20">
        <ScrollReveal className="mx-auto max-w-3xl">
          <h2 className="font-hero-display mb-2 text-2xl font-bold tracking-wide text-foreground md:text-3xl">
            Featured Highlights
          </h2>
          <p className="font-mono mb-10 text-[10px] tracking-[0.3em] text-[color:color-mix(in_oklch,var(--afro-copper)_65%,var(--muted-foreground))]">
            DATA FEED /// LIVE WORK
          </p>

          <StaggerReveal className="space-y-5">
            <StaggerItem>
              <motion.div
                className="cyber-panel--subtle rounded-xl p-6 transition-colors hover:border-primary/40"
                whileHover={{ x: 4 }}
              >
                <h3 className="font-display mb-2 text-sm font-semibold tracking-wide text-primary md:text-base">
                  <a
                    href="https://tamerian-materials.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-cyan-300 hover:underline"
                  >
                    Tamerian Materials
                  </a>
                </h3>
                <p className="text-foreground/80 text-sm">
                  Bio-derived multifunctional composites for self-powered
                  sensing. The filed architecture proposes multiple constituent
                  mechanisms, including a room-temperature quantum-sensing
                  research hypothesis; integrated performance remains
                  unvalidated. {TAMERIAN_PATENT.publicStatus} ·{" "}
                  {TAMERIAN_PATENT.filedDate} · {TAMERIAN_PATENT.claimCount}{" "}
                  claims (source: live patents section on the site above).
                </p>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="cyber-panel--subtle rounded-xl p-6 transition-colors hover:border-primary/40"
                whileHover={{ x: 4 }}
              >
                <h3 className="font-display mb-2 text-sm font-semibold tracking-wide text-primary md:text-base">
                  <a
                    href="https://techbridge-collective.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-cyan-300 hover:underline"
                  >
                    TechBridge Collective
                  </a>
                </h3>
                <p className="text-foreground/80 text-sm">
                  A planned Digital Navigator hub model for the Triangle,
                  combining paid human help, deterministic H.K. triage, and
                  TechMinutes® reporting. It is designed, not yet operating. The
                  SPAN-modeled figures—Year {TECHBRIDGE_ROLLOUT.year1Hubs} hubs
                  and {TECHBRIDGE_ROLLOUT.year1Navigators} Navigators, scaling
                  toward {TECHBRIDGE_ROLLOUT.year2Hubs} hubs and an
                  approximately{" "}
                  {TECHBRIDGE_ROLLOUT.year2ResidentsSom.toLocaleString()}
                  -resident serviceable market—are planning targets, not
                  outcomes or host commitments. See{" "}
                  <a
                    href={TECHBRIDGE_SPAN_IMPACT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    techbridge-collective.org/impact
                  </a>
                  .
                </p>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="cyber-panel--subtle rounded-xl p-6 transition-colors hover:border-primary/40"
                whileHover={{ x: 4 }}
              >
                <h3 className="font-display mb-2 text-sm font-semibold tracking-wide text-primary md:text-base">
                  <a
                    href={PUBLIC_WORLD_URLS.queenCalifia}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-cyan-300 hover:underline"
                  >
                    Queen Califia CyberAI
                  </a>
                </h3>
                <p className="text-foreground/80 text-sm">
                  A human-authorized, evidence-bound cybersecurity command
                  surface with Cyber, Identity, and Markets cores. The public
                  experience is an active-development demo—not an autonomous
                  operator or production security service.
                </p>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="cyber-panel--subtle rounded-xl p-6 transition-colors hover:border-primary/40"
                whileHover={{ x: 4 }}
              >
                <h3 className="font-display mb-2 text-sm font-semibold tracking-wide text-primary md:text-base">
                  Architected Multi-Modal Coupling (AMC)
                </h3>
                <p className="text-foreground/80 text-sm">
                  Research-side framing for the composite hypothesis (preprint
                  on this site). For the full product narrative, patents, and
                  manufacturing story, use{" "}
                  <a
                    href="https://tamerian-materials.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    tamerian-materials.com
                  </a>
                  .
                </p>
              </motion.div>
            </StaggerItem>
          </StaggerReveal>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="mt-16 border-t border-[color:color-mix(in_oklch,var(--cyan)_25%,var(--afro-gold))] py-10">
        <div className="container mx-auto space-y-4 px-4 text-center">
          <p className="font-mono text-[10px] tracking-[0.35em] text-muted-foreground">
            END OF LINE /// STAY CONNECTED
          </p>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Jonathan Peoples. All rights reserved.
          </p>
          <p className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-xs tracking-wide">
            <a
              href={PUBLIC_WORLD_URLS.queenCalifia}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400/80 transition-colors hover:text-primary"
            >
              Queen Califia CyberAI
            </a>
            <a
              href="https://tamerian-materials.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400/80 transition-colors hover:text-primary"
            >
              Tamerian Materials
            </a>
            <a
              href="https://techbridge-collective.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400/80 transition-colors hover:text-primary"
            >
              TechBridge Collective
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
