// Build-time access to the exported data in public/data/. Imported only from Astro frontmatter,
// so none of this is shipped to the browser. Client islands fetch /data/*.json themselves.
import meta from '../../public/data/meta.json';
import headline from '../../public/data/headline.json';
import funnel from '../../public/data/funnel.json';
import deptSummary from '../../public/data/dept_summary.json';
import profiles from '../../public/data/pv_profiles.json';
import flexInputs from '../../public/data/flex_inputs.json';
import brands from '../../public/data/inverter_brands.json';
import installers from '../../public/data/installers_by_dept.json';
import facts from '../../public/data/facts.json';
import rule from '../../public/data/rule.json';
import validation from '../../public/data/validation.json';
import type {
  MetaFile, HeadlineFile, FunnelFile, DeptSummaryFile, ProfilesFile, FlexInputsFile, BrandsFile,
  InstallersFile, FactsFile, RuleFile, ValidationFile, SitesFile, Site, SourceInfo,
} from './types';
import { fmtDate } from './format';
import { decodeSites } from './sites';
export { decodeSites };

export const META = meta as unknown as MetaFile;
export const HEADLINE = headline as unknown as HeadlineFile;
export const FUNNEL = funnel as unknown as FunnelFile;
export const DEPTS = deptSummary as unknown as DeptSummaryFile;
export const PROFILES = profiles as unknown as ProfilesFile;
export const FLEX = flexInputs as unknown as FlexInputsFile;
export const BRANDS = brands as unknown as BrandsFile;
export const INSTALLERS = installers as unknown as InstallersFile;
export const FACTS = facts as unknown as FactsFile;
export const RULE = rule as unknown as RuleFile;
export const VALIDATION = validation as unknown as ValidationFile;

const ALL = [META, HEADLINE, FUNNEL, DEPTS, PROFILES, FLEX, BRANDS, INSTALLERS, FACTS, RULE, VALIDATION];
/** True if any exported file is still M0 mock data. */
export const IS_MOCK = ALL.some((f) => (f as { meta?: { _mock?: boolean } }).meta?._mock === true);

export const REGISTER_AS_OF = META.register_as_of;
export const REGISTER_AS_OF_LABEL = fmtDate(META.register_as_of);

export function source(id: string): SourceInfo | undefined {
  return META.sources.find((s) => s.id === id);
}

/** Provenance props for <Info> from a source id. */
export function prov(id: string): { source: string; sourceUrl?: string; asOf?: string } {
  const s = source(id);
  if (!s) return { source: id };
  return { source: s.name, sourceUrl: s.url, asOf: fmtDate(s.as_of ?? s.retrieved) };
}

/** Verified fact text, or null (unverified facts are never exported). */
export function fact(id: string) {
  return FACTS.facts[id] ?? null;
}

/** Decode the compact sites file into objects (build time only). */
export async function loadSites(): Promise<Site[]> {
  const mod = (await import('../../public/data/sites.json')).default as unknown as SitesFile;
  return decodeSites(mod);
}
