"""`seuil build departments`: one record per mainland department (SPEC §5.6)."""

from __future__ import annotations

import json
import logging
from typing import Any

import pandas as pd

from .. import jsonio
from ..paths import INTERIM
from .profiles import mainland_depts

log = logging.getLogger("seuil.build.departments")
EMPTY = {"count": 0, "mw": 0.0, "solar_count": 0, "solar_mw": 0.0, "wind_count": 0, "wind_mw": 0.0}


def build() -> list[dict[str, Any]]:
    agg = json.loads((INTERIM / "aggregates.json").read_text())["by_dept"]
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    scores = pd.read_pickle(INTERIM / "scores.pkl")
    focus = big.merge(scores, on="id", how="inner")
    dept_yield = json.loads((INTERIM / "dept_yield.json").read_text())
    routes = json.loads((INTERIM / "routes.json").read_text())
    installers = {r["code"]: r["pv_installers"] for r in routes["installers"]["departments"]}
    region_of: dict[str, str] = {}
    for name in ("home.pkl", "commercial.pkl", "sites_1mw.pkl"):
        df = pd.read_pickle(INTERIM / name)
        region_of.update(df[df["dept"].ne("")].drop_duplicates("dept").set_index("dept")["region"].to_dict())
    out = []
    for d in mainland_depts():
        code = d["code"]
        a = agg.get(code, {})
        f = focus[focus["dept"].eq(code)].sort_values(["rank_in_dept"])
        clusters = []
        fs = f[f["cluster_id"].notna()]
        for cid, g in fs.groupby("cluster_id"):
            size = int(g["cluster_size"].iloc[0])
            if size >= 3:
                # size is the whole cluster (may cross the department border); list this dept's members
                clusters.append({"id": int(cid), "size": size, "in_dept": int(len(g)), "mw": round(float(g["mw"].sum()), 2),
                                 "communes": sorted(g["commune"].unique().tolist())[:8]})
        clusters.sort(key=lambda c: (-c["size"], c["id"]))
        b = {k: a.get(k, EMPTY) for k in ("focus", "mid", "large")}
        out.append({
            "code": code,
            "name": d["name"],
            "region": region_of.get(code) or "",
            "bands": b,
            "commercial": a.get("commercial", EMPTY),
            "home": {"installations": int(a.get("home", EMPTY)["count"]), "mw": float(a.get("home", EMPTY)["mw"])},
            "yield_kwh_kwp": dept_yield.get(code),
            "pv_installers": installers.get(code),
            "clusters": clusters,
            "cluster_count": int(fs["cluster_id"].nunique()),
            "top10": f.head(10)["id"].tolist(),
        })
    return out


def run() -> list[dict[str, Any]]:
    depts = build()
    jsonio.write(INTERIM / "departments.json", depts, indent=1)
    log.info("%d departments; %d with ≥1 focus site", len(depts), sum(1 for d in depts if d["bands"]["focus"]["count"]))
    return depts
