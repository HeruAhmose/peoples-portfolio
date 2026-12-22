import { PUBLIC_WORLD_URLS } from "./publicWorlds";

export const ABOUT_RESUME_PDF_PATH = `${import.meta.env.BASE_URL}Jonathan-Peoples-Resume.pdf`;

export const aboutContact = {
  location: "North Carolina",
  email: "aitconsult22@gmail.com",
  linkedinHref: "https://www.linkedin.com/in/jonathanpeoples/",
  linkedinLabel: "linkedin.com/in/jonathanpeoples",
  linkedinCertificationsDetailsHref:
    "https://www.linkedin.com/in/jonathanpeoples/details/certifications/",
} as const;

export const aboutHeadline =
  "U.S. NAVY VETERAN · FOUNDER · INVENTOR · COMPTIA A+ CERTIFIED";

export const aboutSummary =
  "Born in Salisbury and raised in Kannapolis, North Carolina, Jonathan Peoples carries a through-line from football and military service into materials innovation, cybersecurity, and community technology. The portfolio is not a résumé of unrelated jobs; it is a living map of the systems he is building now.";

export const founderOriginFacts = [
  {
    label: "ORIGIN",
    value: "Born in Salisbury, North Carolina",
    detail:
      "The beginning of a North Carolina story shaped by movement, discipline, and building from first principles.",
  },
  {
    label: "ROOTS",
    value: "Raised in Kannapolis",
    detail:
      "Kannapolis became the formative home base for football, community, and the competitive discipline that carries into the work today.",
  },
  {
    label: "FOOTBALL",
    value: "A.L. Brown → Navy football",
    detail:
      "Played football in Kannapolis and was listed by Navy as a 2004 slot-back recruit from Kannapolis, North Carolina.",
  },
  {
    label: "SERVICE",
    value: "U.S. Navy veteran",
    detail:
      "Military service remains part of the operating philosophy: mission focus, accountability, resilience, and service beyond self.",
  },
] as const;

export const founderThesis = [
  "Build new systems instead of accepting fragmented ones as inevitable.",
  "Connect materials, cybersecurity, AI, and community infrastructure rather than treating them as isolated industries.",
  "Keep human agency and transparent governance inside advanced technology.",
  "Translate research into interactive systems people can inspect, challenge, and use.",
] as const;

export const currentWorlds = [
  {
    id: "tamerian",
    title: "Tamerian Materials",
    eyebrow: "MATTER /// ENERGY /// QUANTUM",
    href: PUBLIC_WORLD_URLS.tamerian,
    description:
      "Bio-derived multifunctional composites for self-powered sensing: a filed research architecture whose integrated performance remains unvalidated.",
    signal: "MATERIALS",
  },
  {
    id: "califia",
    title: "Queen Califia CyberAI",
    eyebrow: "SECURITY /// GOVERNANCE /// AUTONOMY",
    href: PUBLIC_WORLD_URLS.queenCalifia,
    description:
      "A public, human-authorized cybersecurity interface demo exploring shared signals, biomimetic defense, and post-quantum readiness within explicit evidence boundaries.",
    signal: "CYBER",
  },
  {
    id: "techbridge",
    title: "TechBridge Collective",
    eyebrow: "ACCESS /// DIGNITY /// INFRASTRUCTURE",
    href: PUBLIC_WORLD_URLS.techBridge,
    description:
      "A planned digital-equity model built around paid Digital Navigators, deterministic H.K. triage, and proposed service measurement. It is not yet operating.",
    signal: "COMMUNITY",
  },
  {
    id: "trai",
    title: "TRAI",
    eyebrow: "ORGANISM /// SYSTEMS /// INTEROPERABILITY",
    href: PUBLIC_WORLD_URLS.trai,
    description:
      "The systems world connecting research, interfaces, orchestration, and the shared organism protocol across the portfolio.",
    signal: "SYSTEMS",
  },
] as const;

export const aboutSkillBullets = [
  "Advanced materials · biomimetic systems · energy-harvesting directions · quantum-sensing hypotheses",
  "Cybersecurity architecture · AI orchestration · post-quantum design · explicit human authorization",
  "Interactive systems · React/TypeScript · research UX · 3D/holographic interfaces",
  "Digital equity · community technology planning · service design · evidence-bounded measurement",
] as const;

export type LinkedInCredential = {
  title: string;
  issuer: string;
  issued: string;
  credentialHref?: string;
};

export const linkedInLicensesAndCertifications: LinkedInCredential[] = [
  {
    title: "IT Security: Defense against the digital dark arts",
    issuer: "United Latino Students Association",
    issued: "Mar 2025",
    credentialHref:
      "https://www.coursera.org/account/accomplishments/records/IDWYDI4PTAS8",
  },
  {
    title: "System Administration and IT Infrastructure Services",
    issuer: "Google",
    issued: "Mar 2025",
    credentialHref:
      "https://www.coursera.org/account/accomplishments/records/CL0ID3V0Z82C",
  },
  {
    title: "Google IT Support Professional Certificate (v2)",
    issuer: "Coursera",
    issued: "Mar 2025",
    credentialHref:
      "https://www.credly.com/badges/a4e76a58-9cc9-4d03-9167-64db2475778a",
  },
] as const;

export const credentialRegisterHref =
  "https://github.com/HeruAhmose/HeruAhmose#complete-credential-register";

export const credentialHighlights = [
  {
    title: "CompTIA A+ ce",
    status: "Issuer-confirmed industry certification",
    summary: "Issued June 27, 2025 · expires June 27, 2028",
    href: "https://www.credly.com/badges/8159c509-8f43-4c08-a186-c24749bafffa/linked_in_profile",
    action: "Verify certification",
  },
  {
    title: "NPower Tech Fundamentals",
    status: "Issuer-confirmed training completion",
    summary: "Certificate of Achievement · 2025",
    href: "https://credsverse.com/credentials/6253bf13-2f6c-43b0-8e22-9db70457b4fd?preview=1",
    action: "Verify completion",
  },
  {
    title: "NPower Leadership & Go Getter Awards",
    status: "Original award documents reviewed",
    summary:
      "Egregia Cum Laude · July 8, 2025; original certificates documented, not separate industry certifications.",
    href: "https://www.linkedin.com/in/jonathanpeoples/",
    action: "See Featured evidence",
  },
] as const;

export const aboutCertificationsResumeSupplement =
  "Additional training spans cybersecurity, IT support, project management, UX, cloud technologies, data, automation, and AI.";

export type AboutRole = {
  title: string;
  org: string;
  location?: string;
  period: string;
  bullets: string[];
};

/**
 * Compatibility exports intentionally remain empty.
 * The public portfolio no longer presents unrelated employment history.
 */
export const aboutExperiencePrimary: AboutRole[] = [];
export const aboutExperienceAdditional: string[] = [];

export const aboutEducation = [
  "United States Naval Academy — engineering coursework",
  "SUNY Maritime — international business coursework",
  "NPower — technology and cybersecurity training",
] as const;

export const aboutHonors =
  "U.S. Navy veteran · football background · founder and builder across materials, cybersecurity, and community technology";
