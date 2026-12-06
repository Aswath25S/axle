// M0 ONLY: writes clearly-marked mock JSON ("_mock": true) so the scaffold renders before the pipeline runs.
// Every value here is fake. The pipeline (`uv run seuil export`) overwrites all of these files.
import { writeFileSync, mkdirSync } from 'node:fs';

const out = new URL('../public/data/', import.meta.url);
mkdirSync(out, { recursive: true });
const meta = {
  generated_at: '2026-12-05T00:00:00Z',
  register_as_of: '2026-09-30',
  sources: ['mock'],
  notes: 'MOCK DATA for the M0 scaffold. Not real.',
  _mock: true,
};
const w = (name, obj) => writeFileSync(new URL(name, out), JSON.stringify({ meta, ...obj }, null, 1));
const band = (count, mw) => ({ count, mw, solar_count: count, solar_mw: mw, wind_count: 0, wind_mw: 0 });
const BANDS = ['home', 'commercial', 'focus', 'mid', 'large'];
const flat = (v) => Array.from({ length: 12 }, (_, m) => Array.from({ length: 24 }, (_, h) => Math.max(0, Math.sin(((h - 6) / 14) * Math.PI)) * v * (0.5 + 0.5 * Math.sin(((m - 2) / 12) * Math.PI))));

w('meta.json', {
  snapshot_date: '2026-12-05',
  register_as_of: '2026-09-30',
  sources: [
    { id: 'mock', name: 'Mock source', url: 'https://example.org', licence: 'n/a', retrieved: '2026-12-05', used_for: 'M0 scaffold', attribution: 'Mock' },
  ],
});
w('headline.json', {
  bands: {
    home: { ...band(100, 10), label: 'Homes (under 36 kW)', rule_status: 'Not covered', rule_date: null },
    commercial: { ...band(100, 10), label: 'Commercial (36 kW–1 MW)', rule_status: 'Not covered', rule_date: null },
    focus: { ...band(100, 10), label: '1–5 MW (focus)', rule_status: 'Covered from 1 Mar 2027', rule_date: '2027-03-01' },
    mid: { ...band(100, 10), label: '5–10 MW', rule_status: 'Covered since 1 Dec 2026', rule_date: '2026-12-01' },
    large: { ...band(100, 10), label: '10 MW and above', rule_status: 'Already covered before the change', rule_date: null },
  },
  home_installations: 1000,
  flex_default: { month: 5, hour: 13, profile: 'p90', total_mw: 1, focus_mw: 1, ceiling_mw: 10, by_band: Object.fromEntries(BANDS.map((b) => [b, 0.2])) },
  reach_fr_partners: 0.06,
  reach_fr_partners_is_lower_bound: true,
  reach_with_elsewhere: 0.08,
  top3_micro_share: 0.69,
  focus_date: '2027-03-01',
  mid_date: '2026-12-01',
  build_date: '2026-12-05',
  days_to_focus_date_at_build: 86,
});
w('funnel.json', {
  layers: [
    { id: 'all', label: 'All mainland solar', count: 1000, mw: 1000, caption: 'Mock' },
    { id: 'ge1', label: '1 MW and above', count: 300, mw: 700, caption: 'Mock' },
    { id: 'new', label: 'Newly covered (1–10 MW)', count: 200, mw: 400, caption: 'Mock' },
    { id: 'focus', label: '1–5 MW', count: 150, mw: 300, caption: 'Mock', focus: true },
  ],
  steps: [{ step: 'mock', rows: 1 }],
});
const cols = ['id', 'name', 'tech', 'kw', 'mw', 'band', 'rule_status', 'rule_date', 'commissioned', 'grid_operator', 'voltage', 'insee', 'commune', 'dept', 'dept_name', 'region', 'lat', 'lon', 'lat_raw', 'lon_raw', 'loc_precision', 'yield_kwh_kwp', 'cluster_n', 's_size', 's_sun', 's_cluster', 'score', 'rank_national', 'rank_in_dept', 'cluster_id', 'cluster_size'];
const rows = Array.from({ length: 30 }, (_, i) => {
  const mw = 1 + (i % 9) * 0.5;
  const b = mw <= 5 ? 'focus' : 'mid';
  return [`MOCK${i}`, `Mock site ${i}`, 'solar', mw * 1000, mw, b, b === 'focus' ? 'Covered from 1 Mar 2027' : 'Covered since 1 Dec 2026', b === 'focus' ? '2027-03-01' : '2026-12-01', '2015-01-01', 'Mock DSO', null, '13001', 'Mockville', '13', 'Mock-dept', 'Mock region', 43.5 + i * 0.01, 5 + i * 0.01, 43.5, 5, 'commune_centre', 1300, 2, (mw - 1) * 25, 50, 20, 40, i + 1, i + 1, 1, 3];
});
w('sites.json', { columns: cols, rows });
w('dept_summary.json', {
  departments: ['13', '33', '69'].map((code) => ({
    code, name: `Mock ${code}`, region: 'Mock region',
    bands: { focus: band(10, 20), mid: band(2, 12), large: band(1, 15) },
    commercial: band(100, 20), home: { installations: 1000, mw: 6 },
    yield_kwh_kwp: 1300, pv_installers: 50, clusters: [], cluster_count: 0, top10: ['MOCK0', 'MOCK1'],
  })),
});
w('pv_profiles.json', { bands: Object.fromEntries(BANDS.map((b) => [b, { mean: flat(0.5), p90: flat(0.7) }])), availability_hours_50pct: null });
const av = (value, rationale = 'Mock') => ({ value, rationale, label: 'assumption' });
w('flex_inputs.json', {
  bands: BANDS,
  installed_mw: Object.fromEntries(BANDS.map((b) => [b, 10])),
  export_share: Object.fromEntries(BANDS.map((b) => [b, av(1)])),
  reach: Object.fromEntries(BANDS.map((b) => [b, av(1)])),
  capture: Object.fromEntries(BANDS.map((b) => [b, av(0.1)])),
  headline: { month: 5, hour: 13, profile: 'p90', label: 'a sunny May lunchtime' },
  score_weights: { size: av(0.4), sun: av(0.3), cluster: av(0.3) },
  cluster_radius_km: 15,
});
w('inverter_brands.json', {
  brands: [
    { id: 'mock_a', name: 'Mock brand A', share: 0.6, range: null, type: 'micro', status: 'not_partner', status_source_url: null, status_note: null, sources: [] },
    { id: 'mock_b', name: 'Mock brand B', share: 0.4, range: null, type: 'central', status: 'fr_partner', status_source_url: null, status_note: null, sources: [] },
  ],
  reach_fr_partners: 0.4, reach_fr_partners_is_lower_bound: false, reach_with_elsewhere: 0.4, top3_micro_share: 0.6,
  caveats: ['Mock'],
});
w('installers_by_dept.json', {
  departments: [{ code: '13', name: 'Mock 13', pv_installers: 10, home_installations: 1000, per_1000: 10, flag: false }],
  thresholds: { home_top_quartile: 1, per_1000_median: 1 },
  domain_label: 'Mock',
});
w('facts.json', { facts: {} });
w('rule.json', { fields: {}, open_questions: [], timeline: [], thresholds_kw: { focus_min: 1000, focus_max: 5000, mid_max: 10000, commercial_min: 36 } });
w('validation.json', { hard: [], soft: [] });
writeFileSync(new URL('sites.csv', out), '﻿id,name\r\nMOCK0,Mock site 0\r\n');
writeFileSync(
  new URL('departments.geojson', out),
  JSON.stringify({ type: 'FeatureCollection', _mock: true, features: ['13', '33', '69'].map((code, i) => ({ type: 'Feature', properties: { code, nom: `Mock ${code}` }, geometry: { type: 'Polygon', coordinates: [[[i, 45], [i + 1, 45], [i + 1, 46], [i, 46], [i, 45]]] } })) }),
);
console.log('mock data written');
