export type JobStatus =
  | "queued"
  | "watch"
  | "approved"
  | "applied"
  | "interview"
  | "offer"
  | "rejected"
  | "skipped";

export type Profile = {
  isDemo: boolean;
  fullName: string;
  title: string;
  city: string;
  target: string;
  yearsExperience: string;
  noticeDays: number;
  visa: string;
  askAed: string;
  stack: string[];
  headline: string;
  email: string;
  linkedin: string;
  github: string;
  portfolio: string;
};

export type MatchSettings = {
  exactMatchMin: number;
  requireUaeLocation: boolean;
  titleInclude: string[];
  titleExclude: string[];
  stackRequired: string[];
  forbidAgencyContract: boolean;
  lastHuntAt?: string;
  lastHuntNote?: string;
};

export type Job = {
  id: string;
  source: string;
  company: string;
  companyLabel: string;
  title: string;
  location: string;
  url: string;
  applyEmail?: string;
  match: number;
  exactMatch: boolean;
  reasons: string[];
  status: JobStatus;
  cvNote: string;
  cvVariantSlug?: string;
  updatedAt: string;
  alertedAt?: string;
};

export type CvVariant = {
  slug: string;
  title: string;
  useWhen: string;
  stack: string[];
  githubPath: string;
  releaseUrl: string;
  lastUsedJob: string;
};

export type Playbook = {
  slug: string;
  title: string;
  summary: string;
  order: number;
  body: string;
};

export type TargetCompany = {
  name: string;
  priority: number;
  greenhouseBoard: string;
  url: string;
  careersEmail: string;
  notes: string;
};

export type SavedSearch = {
  name: string;
  url: string;
  cadence: string;
  kind: "auto" | "manual";
};

export type HqSource = "sanity" | "demo" | "demo-fallback";

export type HqData = {
  source: HqSource;
  generatedAt: string;
  profile: Profile;
  matchSettings: MatchSettings;
  jobs: Job[];
  cvs: CvVariant[];
  playbooks: Playbook[];
  companies: TargetCompany[];
  searches: SavedSearch[];
};

export const PIPELINE_COLUMNS: { id: JobStatus; label: string }[] = [
  { id: "queued", label: "Queued" },
  { id: "watch", label: "Watch" },
  { id: "applied", label: "Applied" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
];
