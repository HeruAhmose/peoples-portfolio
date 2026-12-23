import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Route, Switch, useLocation } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LatticeIgnition } from "./components/cinematic/LatticeIgnition";
import Navigation from "./components/Navigation";
import HKAssistant from "./components/HKAssistant";
import Home from "./pages/Home";
import PageLoadFallback from "./components/PageLoadFallback";
import { useAudioSystem } from "./hooks/useAudioSystem";
import { consumeFreshPeoplesPortalArrival } from "./lib/worldPortalArrival";
import { appendRoutePaths } from "./lib/routeRegistry";

const MaterialsScience = lazy(() => import("./pages/MaterialsScience"));
const CommunityImpact = lazy(() => import("./pages/CommunityImpact"));
const ResearchLab = lazy(() => import("./pages/ResearchLab"));
const ProjectGallery = lazy(() => import("./pages/ProjectGallery"));
const CareerTimeline = lazy(() => import("./pages/CareerTimeline"));
const NotFound = lazy(() => import("./pages/NotFound"));

function pathToSection(loc: string): string {
  const raw = loc.split("?")[0] || "/";
  const path = raw.replace(/\/$/, "") || "/";
  if (path === "/" || path === "") return "home";
  const seg = path.slice(1);
  if (
    seg === "materials" ||
    seg === "community" ||
    seg === "research" ||
    seg === "gallery" ||
    seg === "timeline"
  )
    return seg;
  return "not-found";
}

function sectionToPath(section: string): string {
  if (section === "home") return "/";
  return `/${section}`;
}

const SECTION_TITLES: Record<string, string> = {
  home: "Jonathan Peoples | Founder and Inventor",
  "not-found": "Page not found | Jonathan Peoples",
  materials: "Materials Science | Jonathan Peoples",
  community: "Community Impact | Jonathan Peoples",
  research: "Research Lab | Jonathan Peoples",
  gallery: "3D Project Gallery | Jonathan Peoples",
  timeline: "Founder Journey | Jonathan Peoples",
};

// Retain the existing route-discovery contract in first-party code instead
// of patching a specific installed Wouter version. Derive the registry from
// the actual routes, including children of React fragments.
function RegisteredSwitch({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const routeWindow = window as Window & { __WOUTER_ROUTES__?: string[] };
    const registered = (routeWindow.__WOUTER_ROUTES__ ??= []);
    appendRoutePaths(children, registered);
  }, [children]);

  return <Switch>{children}</Switch>;
}

function Router({
  activeSection,
  onNavigate,
}: {
  activeSection: string;
  onNavigate: (section: string) => void;
}) {
  return (
    <RegisteredSwitch>
      <Route
        path="/"
        component={() => (
          <Home activeSection={activeSection} onNavigate={onNavigate} />
        )}
      />
      <Route path="/materials">
        <Suspense fallback={<PageLoadFallback />}>
          <MaterialsScience
            activeSection={activeSection}
            onNavigate={onNavigate}
          />
        </Suspense>
      </Route>
      <Route path="/community">
        <Suspense fallback={<PageLoadFallback />}>
          <CommunityImpact
            activeSection={activeSection}
            onNavigate={onNavigate}
          />
        </Suspense>
      </Route>
      <Route path="/research">
        <Suspense fallback={<PageLoadFallback />}>
          <ResearchLab activeSection={activeSection} onNavigate={onNavigate} />
        </Suspense>
      </Route>
      <Route path="/gallery">
        <Suspense fallback={<PageLoadFallback />}>
          <ProjectGallery
            activeSection={activeSection}
            onNavigate={onNavigate}
          />
        </Suspense>
      </Route>
      <Route path="/timeline">
        <Suspense fallback={<PageLoadFallback />}>
          <CareerTimeline
            activeSection={activeSection}
            onNavigate={onNavigate}
          />
        </Suspense>
      </Route>
      <Route path="/404">
        <Suspense fallback={<PageLoadFallback />}>
          <NotFound />
        </Suspense>
      </Route>
      <Route>
        <Suspense fallback={<PageLoadFallback />}>
          <NotFound />
        </Suspense>
      </Route>
    </RegisteredSwitch>
  );
}

function App() {
  const [location, setLocation] = useLocation();
  const activeSection = pathToSection(location);
  const { isMuted, toggleMute, playSectionTransition, playClickSound } =
    useAudioSystem();
  const [showAwakening, setShowAwakening] = useState(
    () => activeSection === "home"
  );
  const [introBrief] = useState(() => {
    try {
      const seen = sessionStorage.getItem("trai_ignition_seen") === "1";
      sessionStorage.setItem("trai_ignition_seen", "1");
      const portalArrival =
        activeSection === "home" && consumeFreshPeoplesPortalArrival();
      return seen && !portalArrival;
    } catch {
      return false;
    }
  });
  const [hkAssistantOpen, setHkAssistantOpen] = useState(false);
  const hkLauncherRef = useRef<HTMLButtonElement>(null);
  const mainContentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.peoplesAppMounted = "true";
  }, []);

  useEffect(() => {
    document.title =
      SECTION_TITLES[activeSection] ?? SECTION_TITLES.home ?? "Portfolio";
  }, [activeSection]);

  const handleNavigate = (section: string) => {
    if (activeSection === section) return;
    const nextPath = sectionToPath(section);
    void playSectionTransition();
    const transition = (window as any).TRAIOrganismV5?.transitionInternal;
    if (typeof transition === "function") {
      void transition(() => setLocation(nextPath), { label: section });
      return;
    }
    setLocation(nextPath);
  };

  const closeHkAssistant = () => {
    setHkAssistantOpen(false);
    window.requestAnimationFrame(() => hkLauncherRef.current?.focus());
  };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />

          {showAwakening && (
            <LatticeIgnition
              brief={introBrief}
              onComplete={() => setShowAwakening(false)}
            />
          )}

          {!showAwakening && (
            <>
              <a
                href="#peoples-main"
                onClick={event => {
                  const main = mainContentRef.current;
                  if (!main) return;
                  event.preventDefault();
                  main.focus();
                  main.scrollIntoView({ block: "start", behavior: "instant" });
                }}
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[2147482500] focus:rounded-lg focus:border focus:border-primary focus:bg-background focus:px-4 focus:py-3 focus:font-semibold focus:text-foreground focus:outline-2 focus:outline-primary"
              >
                Skip to main content
              </a>
              <Navigation
                activeSection={activeSection}
                onNavigate={handleNavigate}
                audioEnabled={!isMuted}
                onAudioToggle={toggleMute}
              />

              <main
                id="peoples-main"
                ref={mainContentRef}
                tabIndex={-1}
                className="relative z-10 min-h-screen portfolio-story overflow-x-hidden pt-16"
              >
                <div className="relative z-10">
                  <Router
                    activeSection={activeSection}
                    onNavigate={handleNavigate}
                  />
                </div>
              </main>

              <button
                ref={hkLauncherRef}
                type="button"
                onClick={() => {
                  void playClickSound();
                  setHkAssistantOpen(!hkAssistantOpen);
                }}
                className="group fixed bottom-4 left-4 z-[2147482400] flex items-center gap-3 rounded-full border border-[color:color-mix(in_oklch,var(--afro-emerald)_42%,var(--cyan))] bg-background/90 px-2.5 py-2.5 text-left text-foreground shadow-[0_0_36px_-4px_oklch(0.65_0.25_45/0.75),0_0_24px_-6px_color-mix(in_oklch,var(--afro-sapphire)_35%,transparent)] backdrop-blur-md transition-all hover:scale-[1.02] hover:border-cyan-300/55 hover:shadow-[0_0_48px_0_oklch(0.6_0.2_200/0.38)] sm:px-3"
                title={
                  hkAssistantOpen
                    ? "Close H.K. Assistant"
                    : "Open H.K. Assistant"
                }
                aria-label={
                  hkAssistantOpen
                    ? "Close H.K. Assistant"
                    : "Open H.K. Assistant"
                }
                aria-expanded={hkAssistantOpen}
                aria-controls="hk-portfolio-assistant"
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-primary text-primary-foreground shadow-[0_0_18px_-2px_oklch(0.65_0.25_45/0.7)]">
                  <span
                    className="absolute inset-1 rounded-full border border-white/10"
                    aria-hidden
                  />
                  <span className="font-display text-xs font-bold tracking-[0.08em]">
                    HK
                  </span>
                </span>
                <span className="hidden pr-2 sm:block">
                  <span className="block font-display text-xs font-semibold tracking-[0.22em] text-foreground">
                    H.K.
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] tracking-[0.18em] text-cyan-200/75">
                    PORTFOLIO GUIDE
                  </span>
                </span>
              </button>

              <HKAssistant
                isOpen={hkAssistantOpen}
                onClose={closeHkAssistant}
              />
            </>
          )}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
