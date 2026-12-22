import { ORGAN_FACTS, type OrganKey } from "../../../shared/organismFacts";
import { PUBLIC_WORLD_URLS } from "../../../shared/publicWorlds";
import { observable } from "@trpc/server/observable";
import type { TRPCLink } from "@trpc/client";
import type { AppRouter } from "../../../server/routers";

/**
 * staticLink — lets the site work on GitHub Pages, where there is no server.
 *
 * The Pages build has no Express behind it, so every tRPC call would fail:
 * H.K. would sit dead, and an auth error would bounce the visitor toward an
 * OAuth portal that is not there. This link answers from local fixtures instead.
 *
 * Gated on BASE_URL rather than a new env var. The Pages workflow builds with
 * `--base /peoples-portfolio/`; the dev server and the server build both use
 * "/". So a non-root base means "this is the static deployment" without
 * touching vite.config.ts or the workflow.
 *
 * Nothing here invents a credential or a claim. H.K.'s answers come from the
 * verified record; unknown procedures resolve empty rather than throwing.
 */

export const STATIC_MODE =
  typeof import.meta.env.BASE_URL === "string" &&
  import.meta.env.BASE_URL !== "/";

interface Entry {
  match: RegExp;
  answer: string;
}

function organStatus(key: OrganKey): string {
  return ORGAN_FACTS[key].status;
}

const HK_KNOWLEDGE: Entry[] = [
  {
    match:
      /certifications?|credential register|professional credentials|(?:your|his|founder|jonathan['’]s) credentials|comptia|npower|leadership award|go getter award/i,
    answer:
      "Jonathan Peoples holds issuer-confirmed CompTIA A+ ce, issued June 27, 2025 and expiring June 27, 2028. NPower Tech Fundamentals completion is issuer-confirmed; the Leadership and Go Getter Awards are documented by original award certificates. The full register distinguishes training, honors and industry certifications: https://github.com/HeruAhmose/HeruAhmose#complete-credential-register.",
  },
  {
    match: /patent|claim|filed|provisional/i,
    answer: `The hemp-carbon matrix work is recorded in the verified facts layer as ${organStatus("tamerian")}. The filing was made December 11, 2025; no current legal status is represented. Public presentation intentionally omits the application number and nonpublic filing detail.`,
  },
  {
    match: /tamerian|material|composite|carbon|pyrolysis|skeleton/i,
    answer: `Tamerian Materials is the skeleton of the architecture: bio-derived multifunctional composites for self-powered sensing. The AMC architecture combines documented constituent mechanisms into a novel, testable system; complete-system performance remains to be validated. Hemp growth carbon uptake is part of the carbon-negative design position, while full lifecycle carbon impact still requires measurement. See the Materials Science page or ${PUBLIC_WORLD_URLS.tamerian}.`,
  },
  {
    match: /melange|saffron|blue.?gold|beverage|drink|\bphi\b|cbd|thc|heart/i,
    answer: `True Mélange Φ is the heart. ${organStatus("true-melange")}. Blue-Gold Daily is the proposed first saffron tea in bench development. Hempseed-derived ingredients are considered; there are no verified finished-product cannabinoid or health results presented. See the public product-development world at ${PUBLIC_WORLD_URLS.blueGold}.`,
  },
  {
    match: /califia|cyber|secur|\bai\b|brain|threat|attack/i,
    answer: `Queen Califia is the cognitive organ — a human-authorized, evidence-bound cybersecurity command-surface concept with three cores: Cyber, Identity and Markets. ${organStatus("queen-califia")}. The public experience is a demo, not an autonomous operator or production security service. Open it at ${PUBLIC_WORLD_URLS.queenCalifia}.`,
  },
  {
    match: /techbridge|navigator|hub|digital divide|horace|community|hands/i,
    answer: `TechBridge Collective is a planned community-technology hub model with the first proposed pilot in Concord, serving Cabarrus County, built around paid Digital Navigators and deterministic H.K. triage. The Year 1 figures—two hubs and four Navigators—are planning targets, not operating results, schedules, or signed host commitments. It is named for Horace King, the bridge builder born into slavery who connected communities across the American South. ${organStatus("techbridge")}. See the Community Impact page.`,
  },
  {
    match: /foundation|nonprofit|508|charit|give|donat|lymphatic/i,
    answer: `The Peoples Foundation is a separate regenerative-beneficiary affiliate and the lymphatic organ of TRAI. ${organStatus("peoples-foundation")}. It is designed to receive defined allocations from the ventures and return them to community programs; no tax-exempt determination is represented.`,
  },
  {
    match: /mela nation|logistic|mobility|delivery|vessel/i,
    answer: `Mela Nation is the circulatory organ — last-mile logistics and supply-chain resilience for underserved routes. ${organStatus("mela-nation")}.`,
  },
  {
    match: /melanina|apparel|clothing|fashion|hemp wear|\bskin\b/i,
    answer: `MeLaNiNa is the identity organ — hemp apparel and cultural expression, with employee-ownership pathways in the design. ${organStatus("melanina")}.`,
  },
  {
    match:
      /founder|jonathan|\bjon\b|peoples|who (are|is) you|navy|veteran|background|career/i,
    answer:
      "Jonathan Peoples is a U.S. Navy veteran based in Concord, North Carolina, with issuer-confirmed CompTIA A+ ce and documented NPower Tech Fundamentals completion and awards. His professional credential register distinguishes training, award and industry-certification evidence: https://github.com/HeruAhmose/HeruAhmose#complete-credential-register. He is founder and inventor across the TRAI organism.",
  },
  {
    match:
      /contact|reach|email|call|meeting|hire|invest|talk|touch|connect|book|schedule|phone|speak/i,
    answer: "Direct line: aitconsult22@gmail.com or (216) 307-0174.",
  },
  {
    match:
      /trai|organism|seven|organ|architecture|flywheel|sovereign|mandate|mistrust/i,
    answer:
      "TRAI — the Tamerian Renaissance Alliance Initiative — is one living Sovereignty Stack expressed through seven independently viable, mutually reinforcing organs: Skeleton, Heart, Brain, Vessels, Skin, Hands, and Lymphatic. It is not a holding company or a set of disconnected ventures. The Mandate of Mistrust is its constitutional operating doctrine: systems must remain inspectable, evidence-bounded, and governed by human authority. Value returns through The Peoples Foundation to regenerate the substrate.",
  },
];

const HK_FALLBACK =
  "I hold the verified record for TRAI — the patent filing, the seven organs, entity status and contact routes. Ask me about any of those. For anything outside it, reach Jonathan directly at aitconsult22@gmail.com.";

export function hkAnswer(question: string): string {
  return HK_KNOWLEDGE.find(e => e.match.test(question))?.answer ?? HK_FALLBACK;
}

export function extractPrompt(input: unknown): string {
  const q = (input ?? {}) as Record<string, unknown>;
  const directPrompt = q.message ?? q.question ?? q.prompt ?? q.input;
  if (typeof directPrompt === "string") return directPrompt;

  if (Array.isArray(q.messages)) {
    for (let i = q.messages.length - 1; i >= 0; i -= 1) {
      const candidate = q.messages[i];
      if (!candidate || typeof candidate !== "object") continue;

      const message = candidate as Record<string, unknown>;
      if (message.role !== "user" || typeof message.content !== "string")
        continue;

      return message.content;
    }
  }

  return "";
}

function fixture(path: string, input: unknown): unknown {
  const q = (input ?? {}) as Record<string, unknown>;
  switch (path) {
    /* Nobody is signed in on a static deploy, and that is fine. */
    case "auth.me":
      return null;
    case "auth.logout":
      return { success: true };

    case "hk.chat":
    case "ai.chat": {
      const text = hkAnswer(extractPrompt(q));
      return {
        answer: text,
        response: text,
        message: text,
        content: text,
        reply: text,
        sources: [],
        model: "H.K. static guide",
      };
    }

    /* No analytics sink on a static host; accept and drop. */
    case "portfolio.logEvent":
      return { success: true };

    default:
      return null;
  }
}

export const staticLink: TRPCLink<AppRouter> = () => {
  return ({ op }) =>
    observable(observer => {
      const timer = window.setTimeout(() => {
        try {
          observer.next({
            result: { type: "data", data: fixture(op.path, op.input) },
          });
          observer.complete();
        } catch (err) {
          observer.error(err as never);
        }
      }, 90); // a beat of latency so skeletons render rather than flash
      return () => window.clearTimeout(timer);
    });
};
