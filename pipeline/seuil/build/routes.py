"""`seuil build routes`: inverter-brand reach and certified installers per department (SPEC §5.5).
Installer data is published as department-level counts of unique SIRETs only."""

from __future__ import annotations

import json
import logging
from collections import defaultdict
from datetime import date
from typing import Any

import numpy as np
import pandas as pd

from .. import jsonio, seed
from ..fetch import communes as C
from ..fetch import rge as RGE
from ..fetch.common import read_sidecar
from ..paths import INTERIM
from .profiles import mainland_depts

log = logging.getLogger("seuil.build.routes")


def brands_table() -> dict[str, Any]:
    ib = seed.load("inverter_brands")
    partners = seed.load("axle_partners")["partners"]
    brands = [b for b in ib["brands"] if b.get("verified")]
    listed = sum(b["share"] for b in brands if b["share"] != "remainder")
    out = []
    for b in brands:
        share = round(1.0 - listed, 6) if b["share"] == "remainder" else float(b["share"])
        p = partners.get(b["id"], {"status": "not_partner", "source_url": None, "quote": None})
        out.append({
            "id": b["id"], "name": b["name"], "share": share,
            "range": b.get("range"), "type": b.get("type"),
            "status": p["status"], "status_source_url": p.get("source_url"),
            "status_note": p.get("note") or p.get("quote"),
            "sources": [s for s in ib["sources"] if s["id"] in b.get("sources", [])],
            "in_other": b["id"] == "other",
        })
    # Home-solar reach counts only brands whose French launch with Axle covers home solar (status fr_partner).
    # French partners for other scopes (C&I sites, home batteries) are fr_partner_other_scope and not counted (D-041).
    fr = [b for b in out if b["status"] == "fr_partner"]
    # A fr_partner with no published share (SolaX) sits inside "Other": its share is at most that remainder, so the
    # "Other" bucket is counted in full and the reach becomes an upper bound.
    hidden = [pid for b in ib["brands"] if b.get("verified") for pid in (b.get("contains") or [])
              if partners.get(pid, {}).get("status") == "fr_partner"]
    reach_ids = [b["id"] for b in fr] + (["other"] if hidden else [])
    elsewhere = [b for b in out if b["status"] in ("fr_partner", "fr_partner_other_scope", "partner_elsewhere")]
    top3 = [b for b in out if b["id"] in ("enphase", "apsystems", "hoymiles")]
    return {
        "brands": out,
        "reach_fr_partners": round(sum(b["share"] for b in out if b["id"] in reach_ids), 6),
        "reach_fr_partners_is_upper_bound": bool(hidden),
        "reach_fr_partners_hidden": hidden,
        "reach_with_elsewhere": round(sum(b["share"] for b in elsewhere) + (sum(b["share"] for b in out if b["id"] == "other") if hidden else 0), 6),
        "top3_micro_share": round(sum(b["share"] for b in top3), 6),
        "fr_partner_ids": reach_ids,
        "fr_partner_other_scope_ids": [b["id"] for b in out if b["status"] == "fr_partner_other_scope"],
        "partner_elsewhere_ids": [b["id"] for b in out if b["status"] == "partner_elsewhere"],
        "caveats": [
            "Sample of Hello Watt app users who declared their inverter brand (about 70,000 installations).",
            "Homes only: no brand data exists for commercial or 1–5 MW sites.",
            "National only: no regional brand split.",
        ],
        "sample_note": ib.get("sample_note"),
    }


def postcode_to_dept() -> dict[str, str]:
    """Postcode → department where all communes using that postcode are in one department."""
    rows = json.loads(C.POSTCODES.read_text())
    depts: dict[str, set[str]] = defaultdict(set)
    for r in rows:
        for cp in r.get("codesPostaux") or []:
            depts[cp].add(r["codeDepartement"])
    return {cp: next(iter(d)) for cp, d in depts.items() if len(d) == 1}


def dept_of_postcode(cp: str, mapping: dict[str, str]) -> str | None:
    if not isinstance(cp, str) or len(cp) != 5:
        return None
    if cp in mapping:
        return mapping[cp]
    if cp.startswith("20"):
        return "2A"  # Corsica (excluded downstream either way)
    if cp.startswith("97") or cp.startswith("98"):
        return cp[:3]
    return cp[:2]


def dedupe_installers(df: pd.DataFrame, as_of: date) -> pd.DataFrame:
    """Keep PV rows with a current qualification and one row per SIRET (first postcode seen, sorted for determinism)."""
    d = df[df["domaine"].eq(RGE.PV_DOMAIN)].copy()
    end = pd.to_datetime(d["lien_date_fin"], errors="coerce")
    d = d[end.isna() | (end >= pd.Timestamp(as_of))]
    d = d.sort_values(["siret", "code_postal"]).drop_duplicates("siret", keep="first")
    return d


def installers_by_dept(home_counts: dict[str, int]) -> dict[str, Any]:
    raw = pd.read_csv(RGE.PATH, dtype=str, keep_default_na=False)
    retrieved = date.fromisoformat(read_sidecar(RGE.PATH)["retrieved_at"][:10])
    d = dedupe_installers(raw, retrieved)
    mapping = postcode_to_dept()
    d["dept"] = [dept_of_postcode(cp, mapping) for cp in d["code_postal"]]
    counts = d["dept"].value_counts().to_dict()
    rows = []
    for dep in mainland_depts():
        n = int(counts.get(dep["code"], 0))
        homes = int(home_counts.get(dep["code"], 0))
        rows.append({"code": dep["code"], "name": dep["name"], "pv_installers": n, "home_installations": homes,
                     "per_1000": round(n / homes * 1000, 3) if homes else None})
    homes_arr = np.array([r["home_installations"] for r in rows], dtype=float)
    per = np.array([r["per_1000"] for r in rows if r["per_1000"] is not None], dtype=float)
    q75 = float(np.quantile(homes_arr, 0.75))
    med = float(np.median(per))
    for r in rows:
        r["flag"] = bool(r["home_installations"] >= q75 and r["per_1000"] is not None and r["per_1000"] < med)
    mainland_total = sum(r["pv_installers"] for r in rows)
    return {
        "departments": rows,
        "thresholds": {"home_top_quartile": q75, "per_1000_median": med},
        "domain_label": RGE.PV_DOMAIN,
        "unique_sirets_all": int(len(d)),
        "unique_sirets_mainland": mainland_total,
        "retrieved": retrieved.isoformat(),
    }


def run() -> dict[str, Any]:
    agg = json.loads((INTERIM / "aggregates.json").read_text())
    home_counts = {dept: int(b.get("home", {}).get("solar_count", 0)) for dept, b in agg["by_dept"].items()}
    out = {"brands": brands_table(), "installers": installers_by_dept(home_counts)}
    jsonio.write(INTERIM / "routes.json", out, indent=1)
    b = out["brands"]
    log.info("reach FR home-solar partners %.1f%% (upper bound=%s), with elsewhere %.1f%%, top-3 micro %.1f%%; installers mainland %d, flagged %d",
             b["reach_fr_partners"] * 100, b["reach_fr_partners_is_upper_bound"], b["reach_with_elsewhere"] * 100, b["top3_micro_share"] * 100,
             out["installers"]["unique_sirets_mainland"], sum(r["flag"] for r in out["installers"]["departments"]))
    return out
