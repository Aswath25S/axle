"""`seuil export`: write site/public/data/* (SPEC §7). Every JSON file carries a top-level `meta`."""

from __future__ import annotations

import csv
import io
import json
import logging
import shutil
import subprocess
from datetime import datetime, timezone
from typing import Any

import pandas as pd

from .. import config, jsonio, seed
from ..build.aggregates import UNASSIGNED
from ..build.flex import BandParams, ceiling_params, flex_by_band, sum_bands
from ..fetch import geojson as G
from ..fetch.common import read_sidecar
from ..paths import INTERIM, PUBLIC_DATA, RAW

log = logging.getLogger("seuil.export")

SITE_COLUMNS = [
    "id", "name", "tech", "kw", "mw", "band", "rule_status", "rule_date", "commissioned", "grid_operator", "voltage",
    "insee", "commune", "dept", "dept_name", "region", "lat", "lon", "lat_raw", "lon_raw", "loc_precision",
    "yield_kwh_kwp", "cluster_n", "s_size", "s_sun", "s_cluster", "score", "rank_national", "rank_in_dept",
    "cluster_id", "cluster_size",
]
BAND_ORDER = ["home", "commercial", "focus", "mid", "large"]


def _meta(sources: list[str], notes: str = "") -> dict[str, Any]:
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "register_as_of": config.REGISTER_AS_OF.isoformat(),
        "sources": sources,
        "notes": notes,
    }


def _w(name: str, obj: dict[str, Any], sources: list[str], notes: str = "") -> None:
    jsonio.write(PUBLIC_DATA / name, {"meta": _meta(sources, notes), **obj}, compact=True)


def _clean(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, float) and v != v:
        return None
    if hasattr(v, "item"):
        v = v.item()
        if isinstance(v, float) and v != v:
            return None
    return v


def flex_params(installed: dict[str, float], reach_home: float) -> dict[str, BandParams]:
    a = seed.assumptions()
    out = {}
    for b in BAND_ORDER:
        reach = reach_home if b == "home" else a["reach"][b]["value"]
        out[b] = BandParams(installed_mw=installed[b], export_share=a["export_share"][b]["value"], reach=reach, capture=a["capture"][b]["value"])
    return out


def sites_frame() -> pd.DataFrame:
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    scores = pd.read_pickle(INTERIM / "scores.pkl")
    df = big.merge(scores, on="id", how="left")
    for c in ("lat", "lon", "lat_raw", "lon_raw"):
        df[c] = df[c].round(5)
    df["mw"] = df["mw"].round(4)
    df["kw"] = df["kw"].round(2)
    for c in ("s_size", "s_sun", "s_cluster", "yield_kwh_kwp"):
        df[c] = df[c].round(3)
    for c in ("cluster_n", "rank_national", "rank_in_dept", "cluster_id", "cluster_size"):
        df[c] = df[c].astype("Int64")
    order = {"focus": 0, "mid": 1, "large": 2}
    df = df.assign(_o=df["band"].map(order)).sort_values(["_o", "rank_national", "mw"], ascending=[True, True, False]).drop(columns="_o")
    return df[SITE_COLUMNS]


JSON_DROP = {"kw", "lat_raw", "lon_raw"}


def write_sites(df: pd.DataFrame) -> None:
    rows = [[_clean(v) for v in r] for r in df.itertuples(index=False, name=None)]
    # sites.json drops columns the browser does not need (kw = mw × 1000; raw centres are only used for clustering
    # in the pipeline) to stay under the 1.5 MB budget (SPEC §7). sites.csv keeps every column.
    keep = [i for i, c in enumerate(SITE_COLUMNS) if c not in JSON_DROP]
    _w("sites.json", {"columns": [SITE_COLUMNS[i] for i in keep], "rows": [[r[i] for i in keep] for r in rows]},
       ["register", "communes", "pvgis"],
       "Individual mainland solar and onshore-wind sites of 1 MW and above. Locations are approximate (commune centre). "
       "Score fields only for 1–5 MW sites. kw, lat_raw and lon_raw are in sites.csv only.")
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\r\n")
    w.writerow(SITE_COLUMNS)
    for r in rows:
        w.writerow(["" if v is None else str(v).replace(";", ",") for v in r])
    (PUBLIC_DATA / "sites.csv").write_text("﻿" + buf.getvalue(), encoding="utf-8")


def write_geojson() -> None:
    out = PUBLIC_DATA / "departments.geojson"
    gj = json.loads(G.PATH.read_text())
    gj["features"] = [f for f in gj["features"] if f["properties"]["code"] not in ("2A", "2B")]
    tmp = INTERIM / "departements_mainland.geojson"
    tmp.write_text(json.dumps(gj))
    npx = shutil.which("npx")
    ok = False
    if npx:
        cmd = [npx, "--yes", "mapshaper@0.6", str(tmp), "-simplify", "18%", "keep-shapes", "-o", "precision=0.001", "format=geojson", str(out), "force"]
        try:
            subprocess.run(cmd, check=True, capture_output=True, timeout=300)
            ok = True
        except Exception as exc:  # fall back to the unsimplified mainland file
            log.warning("mapshaper failed (%s); writing unsimplified geojson", exc)
    if not ok:
        out.write_text(json.dumps(gj))
    size = out.stat().st_size
    log.info("departments.geojson: %.0f KB (%d features)", size / 1024, len(json.loads(out.read_text())["features"]))


def run() -> None:
    PUBLIC_DATA.mkdir(parents=True, exist_ok=True)
    a = seed.assumptions()
    rule = seed.rule()
    agg = json.loads((INTERIM / "aggregates.json").read_text())
    nat = agg["national"]
    funnel_log = json.loads((INTERIM / "funnel_log.json").read_text())
    prof = json.loads((INTERIM / "pv_profiles.json").read_text())
    routes = json.loads((INTERIM / "routes.json").read_text())
    depts = json.loads((INTERIM / "departments.json").read_text())
    validation = json.loads((INTERIM / "validation.json").read_text())
    sites = sites_frame()

    # ---- meta.json ------------------------------------------------------------------------
    src = []
    for s in seed.sources():
        entry = {k: s.get(k) for k in ("id", "name", "url", "licence", "licence_url", "used_for", "attribution", "short")}
        sc = read_sidecar(RAW / s["raw"]) if s.get("raw") and (RAW / s["raw"]).is_file() else None
        if s["id"] == "pvgis":
            pv = sorted((RAW / "pvgis").glob("*.json.gz"))
            sc = read_sidecar(pv[0]) if pv else None
        entry["retrieved"] = (sc or {}).get("retrieved_at", "2026-12-05")[:10]
        if s["id"] == "register":
            entry["as_of"] = config.REGISTER_AS_OF.isoformat()
        src.append(entry)
    _w("meta.json", {"snapshot_date": config.SNAPSHOT_DATE.isoformat(), "register_as_of": config.REGISTER_AS_OF.isoformat(), "sources": src},
       [s["id"] for s in src])

    # ---- headline.json ---------------------------------------------------------------------
    installed = {b: nat[b]["solar_mw"] for b in BAND_ORDER}
    brands = routes["brands"]
    params = flex_params(installed, brands["reach_fr_partners"])
    h = a["headline"]
    by_band = flex_by_band(params, prof["bands"], h["profile"], h["month"], h["hour"])
    ceil = flex_by_band(ceiling_params(params), prof["bands"], h["profile"], h["month"], h["hour"])
    bands_out = {}
    for b in BAND_ORDER:
        rb = rule["bands"][b]
        bands_out[b] = {**{k: (round(v, 3) if isinstance(v, float) else v) for k, v in nat[b].items()},
                        "label": rb["label"], "rule_status": rb["rule_status"], "rule_date": rb["rule_date"]}
    focus_date = rule["fields"]["date_1_to_5mw"]["value"]
    days = (datetime.fromisoformat(focus_date).date() - config.SNAPSHOT_DATE).days
    _w("headline.json", {
        "bands": bands_out,
        "home_installations": nat["home"]["count"],
        "flex_default": {"month": h["month"], "hour": h["hour"], "profile": h["profile"], "label": h["label"],
                         "total_mw": round(sum_bands(by_band), 3), "focus_mw": round(by_band["focus"], 3),
                         "ceiling_mw": round(sum_bands(ceil), 3), "ceiling_focus_mw": round(ceil["focus"], 3),
                         "by_band": {k: round(v, 3) for k, v in by_band.items()}},
        "reach_fr_partners": brands["reach_fr_partners"],
        "reach_fr_partners_is_upper_bound": brands["reach_fr_partners_is_upper_bound"],
        "reach_with_elsewhere": brands["reach_with_elsewhere"],
        "top3_micro_share": brands["top3_micro_share"],
        "focus_date": focus_date,
        "mid_date": rule["fields"]["date_over_5mw"]["value"],
        "build_date": config.SNAPSHOT_DATE.isoformat(),
        "days_to_focus_date_at_build": days,
        "availability_hours_50pct": prof["availability_hours_50pct"],
    }, ["register", "pvgis", "hellowatt", "axle_public"], "Flexibility is MW (solar only, wind not sized), never a money value.")

    # ---- funnel.json -----------------------------------------------------------------------
    solar_all_count = sum(nat[b]["solar_count"] for b in BAND_ORDER)
    solar_all_mw = sum(nat[b]["solar_mw"] for b in BAND_ORDER)
    ge1_c = sum(nat[b]["solar_count"] for b in ("focus", "mid", "large"))
    ge1_mw = sum(nat[b]["solar_mw"] for b in ("focus", "mid", "large"))
    new_c = nat["focus"]["solar_count"] + nat["mid"]["solar_count"]
    new_mw = nat["focus"]["solar_mw"] + nat["mid"]["solar_mw"]
    fmt = lambda x: f"{x:,.0f}"
    layers = [
        {"id": "all", "label": "All mainland solar", "count": solar_all_count, "mw": round(solar_all_mw, 1),
         "caption": f"Every in-service solar installation in the register, homes included ({fmt(nat['home']['solar_count'])} of them under 36 kW)."},
        {"id": "ge1", "label": "1 MW and above", "count": ge1_c, "mw": round(ge1_mw, 1),
         "caption": f"Only {ge1_c / solar_all_count:.1%} of installations, but {ge1_mw / solar_all_mw:.0%} of solar capacity."},
        {"id": "new", "label": "Newly covered (1–10 MW)", "count": new_c, "mw": round(new_mw, 1),
         "caption": "Sites the July 2026 order brings under the rule; 10 MW and above were already covered."},
        {"id": "focus", "label": "1–5 MW (focus)", "count": nat["focus"]["solar_count"], "mw": round(nat["focus"]["solar_mw"], 1), "focus": True,
         "caption": f"Covered from 1 March 2027. Plus {fmt(nat['focus']['wind_count'])} onshore-wind sites of 1–5 MW ({fmt(nat['focus']['wind_mw'])} MW), listed but not sized."},
    ]
    _w("funnel.json", {"layers": layers, "steps": funnel_log["steps"], "totals": funnel_log["totals"]}, ["register"])

    # ---- sites ------------------------------------------------------------------------------
    write_sites(sites)

    # ---- dept_summary.json ------------------------------------------------------------------
    _w("dept_summary.json", {"departments": depts, "unassigned": agg["by_dept"].get(UNASSIGNED, {})}, ["register", "pvgis", "rge"])
    write_geojson()

    # ---- profiles + flex inputs ------------------------------------------------------------
    _w("pv_profiles.json", {"bands": prof["bands"], "availability_hours_50pct": prof["availability_hours_50pct"],
                            "years": prof["years"], "params": prof["params"]}, ["pvgis", "register"],
       "kW of output per kW installed, by month (1–12) and local hour (Europe/Paris, 0–23), capacity-weighted by band.")
    lab = lambda d: {k: {"value": v["value"], "rationale": v["rationale"], "label": v["label"]} for k, v in d.items()}
    reach = lab(a["reach"])
    reach["home"]["value"] = brands["reach_fr_partners"]
    _w("flex_inputs.json", {
        "bands": BAND_ORDER, "installed_mw": {k: round(v, 3) for k, v in installed.items()},
        "export_share": lab(a["export_share"]), "reach": reach, "capture": lab(a["capture"]),
        "headline": a["headline"], "score_weights": lab(a["score_weights"]), "cluster_radius_km": a["cluster_radius_km"],
        "dc_ac_ratio": a["dc_ac_ratio"],
    }, ["register", "pvgis"], "installed_mw is solar MW per band (wind is listed but not sized).")

    # ---- routes ----------------------------------------------------------------------------
    _w("inverter_brands.json", {k: brands[k] for k in ("brands", "reach_fr_partners", "reach_fr_partners_is_upper_bound", "reach_fr_partners_hidden", "reach_with_elsewhere",
                                                        "top3_micro_share", "caveats", "fr_partner_ids", "fr_partner_other_scope_ids", "partner_elsewhere_ids", "sample_note")},
       ["hellowatt", "axle_public"])
    inst = routes["installers"]
    _w("installers_by_dept.json", {k: inst[k] for k in ("departments", "thresholds", "domain_label", "unique_sirets_mainland", "retrieved")},
       ["rge", "register"], "Counts of unique SIRETs only. No names, SIRETs or addresses are published.")

    # ---- facts + rule (verified only) ------------------------------------------------------
    facts = {k: {"id": k, **{f: v.get(f) for f in ("text", "source_name", "source_url", "retrieved", "extra_sources")}}
             for k, v in seed.load("facts")["facts"].items() if v.get("verified") is True}
    _w("facts.json", {"facts": facts}, ["legifrance", "axle_public"], "Verified facts only.")
    fields = {k: {f: v.get(f) for f in ("value", "source_name", "source_url", "retrieved", "note")}
              for k, v in rule["fields"].items() if v.get("verified") is True}
    t = rule["thresholds"]
    _w("rule.json", {
        "fields": fields,
        "open_questions": rule["open_questions"],
        "timeline": [x for x in rule["timeline"] if x.get("verified")],
        "thresholds_kw": {"focus_min": t["focus"]["min_kw"], "focus_max": t["focus"]["max_kw"], "mid_max": t["mid"]["max_kw"], "commercial_min": t["commercial"]["min_kw"]},
        "bands": rule["bands"],
    }, ["legifrance"], "Verified fields only; open questions listed honestly.")

    _w("validation.json", {"hard": validation["hard"], "soft": validation["soft"]}, ["register", "sdes"])

    # ---- builder.json (About page) -------------------------------------------------------------
    b = seed.load("builder")
    placeholder = lambda v: isinstance(v, str) and v.startswith("{{")
    _w("builder.json", {"name": b["name"], "bio": b.get("bio", []),
                        "links": {k: (None if placeholder(b.get(k)) else b.get(k)) for k in ("email", "linkedin", "github", "website", "role_url")}},
       [], "Placeholders in data/seed/builder.yaml are exported as null and not shown.")
    sizes = {p.name: round(p.stat().st_size / 1024, 1) for p in sorted(PUBLIC_DATA.iterdir())}
    log.info("exported: %s", sizes)
