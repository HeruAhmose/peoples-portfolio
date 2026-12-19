// A presentation hint only. Portal query parameters do not grant any authority.
const sourceWorlds = new Set([
  "trai",
  "tamerian",
  "bluegold",
  "califia",
  "mela",
  "melanina",
  "techbridge",
  "foundation",
]);
const protocolKeys = ["trai_v", "trai_from", "trai_to", "trai_tx"] as const;
const seenKey = "peoples.portal.lattice.seen";

export function consumeFreshPeoplesPortalArrival(): boolean {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.hidden
  ) {
    return false;
  }

  // The portal can clean the query before React mounts. Navigation Timing
  // retains the original document URL. Reload and history are not new handoffs.
  const entry = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  if (!entry || entry.type !== "navigate") return false;
  const url = new URL(entry.name, window.location.origin);
  if (
    url.origin !== "https://heruahmose.github.io" ||
    url.pathname !== "/peoples-portfolio/" ||
    window.location.pathname !== url.pathname ||
    url.hash ||
    window.location.hash ||
    protocolKeys.some(key => url.searchParams.getAll(key).length !== 1)
  ) {
    return false;
  }

  const params = url.searchParams;
  if (
    params.get("trai_v") !== "5.2" ||
    params.get("trai_to") !== "peoples" ||
    !sourceWorlds.has(params.get("trai_from") ?? "")
  ) {
    return false;
  }
  const token = params.get("trai_tx") ?? "";
  if (!/^[a-z0-9]{7,12}$/.test(token)) return false;
  const age = performance.timeOrigin - Number.parseInt(token, 36);
  if (age < -5000 || age > 120000) return false;

  // Only manage the public opening while replay protection is available.
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(seenKey) ?? "[]");
    const seen = Array.isArray(saved)
      ? saved.filter(
          (value): value is string =>
            typeof value === "string" && /^[a-z0-9]{7,12}$/.test(value)
        )
      : [];
    if (seen.includes(token)) return false;
    sessionStorage.setItem(
      seenKey,
      JSON.stringify([...seen, token].slice(-16))
    );
    return true;
  } catch {
    return false;
  }
}
