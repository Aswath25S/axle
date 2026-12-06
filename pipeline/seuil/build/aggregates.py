"""`seuil build aggregates`: per department and band — installations, MW, solar vs wind (SPEC §5.2)."""

from __future__ import annotations

import json
import logging
from typing import Any

import pandas as pd

from ..paths import INTERIM

log = logging.getLogger("seuil.build.aggregates")
UNASSIGNED = "_unassigned"  # aggregate rows the register only places at region/national level


def _stats(df: pd.DataFrame, count_col: str | None = None) -> dict[str, Any]:
    def cnt(d: pd.DataFrame) -> int:
        return int(d[count_col].sum()) if count_col else int(len(d))

    s, w = df[df["tech"].eq("solar")], df[df["tech"].eq("wind_onshore")]
    return {
        "count": cnt(df), "mw": float(df["kw"].sum()) / 1000,
        "solar_count": cnt(s), "solar_mw": float(s["kw"].sum()) / 1000,
        "wind_count": cnt(w), "wind_mw": float(w["kw"].sum()) / 1000,
    }


def aggregate(home: pd.DataFrame, commercial: pd.DataFrame, big: pd.DataFrame) -> dict[str, Any]:
    frames = {"home": home.assign(band="home"), "commercial": commercial.assign(band="commercial")}
    for b in ("focus", "mid", "large"):
        frames[b] = big[big["band"].eq(b)]
    by_dept: dict[str, dict[str, Any]] = {}
    national: dict[str, Any] = {}
    for band, df in frames.items():
        count_col = "n_installations" if band == "home" else None
        df = df.assign(dept_key=df["dept"].replace("", UNASSIGNED))
        national[band] = _stats(df, count_col)
        for dept, g in df.groupby("dept_key"):
            by_dept.setdefault(dept, {})[band] = _stats(g, count_col)
    return {"national": national, "by_dept": by_dept}


def run() -> dict[str, Any]:
    home = pd.read_pickle(INTERIM / "home.pkl")
    commercial = pd.read_pickle(INTERIM / "commercial.pkl")
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    out = aggregate(home, commercial, big)
    (INTERIM / "aggregates.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    for b, s in out["national"].items():
        log.info("%-10s count=%9d MW=%10.1f (solar %.1f / wind %.1f)", b, s["count"], s["mw"], s["solar_mw"], s["wind_mw"])
    return out
