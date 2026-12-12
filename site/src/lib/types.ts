// Shapes of the JSON files in site/public/data/ (SPEC §7). The pipeline (pipeline/seuil/export/write.py)
// writes these; keep both sides in step.

export type BandId = 'home' | 'commercial' | 'focus' | 'mid' | 'large';
export type Tech = 'solar' | 'wind_onshore';

export interface Meta {
  generated_at: string;
  register_as_of: string;
  sources: string[];
  notes?: string;
  _mock?: boolean;
}

export interface SourceInfo {
  id: string;
  name: string;
  url: string;
  licence: string;
  licence_url?: string;
  retrieved: string;
  as_of?: string;
  used_for: string;
  attribution: string;
  short?: string;
}

export interface MetaFile {
  meta: Meta;
  snapshot_date: string;
  register_as_of: string;
  sources: SourceInfo[];
}

export interface BandStat {
  count: number;
  mw: number;
  solar_count: number;
  solar_mw: number;
  wind_count: number;
  wind_mw: number;
}

export interface HeadlineFile {
  meta: Meta;
  bands: Record<BandId, BandStat & { label: string; rule_status: string; rule_date: string | null }>;
  /** Number of installations represented by home aggregate rows (sum of nbInstallations). */
  home_installations: number;
  flex_default: {
    month: number;
    hour: number;
    profile: 'mean' | 'p90';
    label?: string;
    total_mw: number;
    focus_mw: number;
    ceiling_mw: number;
    ceiling_focus_mw?: number;
    by_band: Record<BandId, number>;
  };
  reach_fr_partners: number;
  reach_fr_partners_is_upper_bound: boolean;
  reach_with_elsewhere: number;
  top3_micro_share: number;
  focus_date: string;
  mid_date: string;
  build_date: string;
  days_to_focus_date_at_build: number;
}

export interface FunnelLayer {
  id: string;
  label: string;
  count: number;
  mw: number;
  caption: string;
  focus?: boolean;
}
export interface FunnelFile {
  meta: Meta;
  layers: FunnelLayer[];
  steps: { step: string; rows: number; note?: string }[];
}

export interface SitesFile {
  meta: Meta;
  columns: string[];
  rows: (string | number | null)[][];
}

/** One site row, decoded from SitesFile. */
export interface Site {
  id: string;
  name: string;
  tech: Tech;
  kw: number;
  mw: number;
  band: BandId;
  rule_status: string;
  rule_date: string | null;
  commissioned: string | null;
  grid_operator: string | null;
  voltage: string | null;
  insee: string;
  commune: string;
  dept: string;
  dept_name: string;
  region: string;
  lat: number | null;
  lon: number | null;
  /** sites.csv only */
  lat_raw?: number | null;
  /** sites.csv only */
  lon_raw?: number | null;
  loc_precision: string;
  yield_kwh_kwp: number | null;
  cluster_n: number | null;
  s_size: number | null;
  s_sun: number | null;
  s_cluster: number | null;
  score: number | null;
  rank_national: number | null;
  rank_in_dept: number | null;
  cluster_id: number | null;
  cluster_size: number | null;
}

export interface DeptSummary {
  code: string;
  name: string;
  region: string;
  bands: Record<'focus' | 'mid' | 'large', BandStat>;
  commercial: BandStat;
  home: { installations: number; mw: number };
  yield_kwh_kwp: number | null;
  pv_installers: number | null;
  clusters: { id: number; size: number; in_dept: number; mw: number; communes: string[] }[];
  cluster_count: number;
  top10: string[];
  bbox?: [number, number, number, number];
}
export interface DeptSummaryFile {
  meta: Meta;
  departments: DeptSummary[];
}

export type Matrix = number[][]; // [12][24]
export interface ProfilesFile {
  meta: Meta;
  bands: Partial<Record<BandId, { mean: Matrix; p90: Matrix }>>;
  availability_hours_50pct?: number;
  years?: [number, number];
}

export interface AssumptionValue {
  value: number;
  rationale: string;
  label: 'assumption' | 'data';
  source_url?: string;
}
export interface FlexInputsFile {
  meta: Meta;
  bands: BandId[];
  installed_mw: Record<BandId, number>;
  export_share: Record<BandId, AssumptionValue>;
  reach: Record<BandId, AssumptionValue>;
  capture: Record<BandId, AssumptionValue>;
  headline: { month: number; hour: number; profile: 'mean' | 'p90'; label: string };
  score_weights: Record<'size' | 'sun' | 'cluster', AssumptionValue>;
  cluster_radius_km: number;
  dc_ac_ratio?: AssumptionValue & { source_url?: string };
}

export type PartnerStatus = 'fr_partner' | 'fr_partner_other_scope' | 'partner_elsewhere' | 'not_partner';
export interface Brand {
  id: string;
  name: string;
  share: number | null;
  range: [number, number] | null;
  type: string | null;
  status: PartnerStatus;
  status_source_url: string | null;
  status_note: string | null;
  sources: { name: string; url: string }[];
  in_other?: boolean;
}
export interface BrandsFile {
  meta: Meta;
  brands: Brand[];
  reach_fr_partners: number;
  reach_fr_partners_is_upper_bound: boolean;
  reach_with_elsewhere: number;
  top3_micro_share: number;
  caveats: string[];
  fr_partner_ids?: string[];
  fr_partner_other_scope_ids?: string[];
  reach_fr_partners_hidden?: string[];
  partner_elsewhere_ids?: string[];
  sample_note?: string;
}

export interface InstallerDept {
  code: string;
  name: string;
  pv_installers: number;
  home_installations: number;
  per_1000: number | null;
  flag: boolean;
}
export interface InstallersFile {
  meta: Meta;
  departments: InstallerDept[];
  thresholds: { home_top_quartile: number; per_1000_median: number };
  domain_label: string;
}

export interface Fact {
  id: string;
  text: string;
  source_name: string;
  source_url: string;
  retrieved: string;
  extra_sources?: { name: string; url: string }[];
}
export interface FactsFile {
  meta: Meta;
  facts: Record<string, Fact>;
}

export interface RuleField<T = unknown> {
  value: T;
  source_name: string;
  source_url: string;
  retrieved: string;
}
export interface RuleFile {
  meta: Meta;
  fields: Record<string, RuleField>;
  open_questions: { id: string; question: string; status: string; answer: string | null; source_url: string | null }[];
  timeline: { date: string; label: string; source_url: string; source_name?: string; threshold?: string }[];
  thresholds_kw: { focus_min: number; focus_max: number; mid_max: number; commercial_min: number };
}

export interface ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  value?: string | number | null;
  detail?: string;
}
export interface ValidationFile {
  meta: Meta;
  hard: ValidationCheck[];
  soft: ValidationCheck[];
}
