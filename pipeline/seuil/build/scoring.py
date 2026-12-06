"""`seuil build scores`: priority score for 1–5 MW sites (SPEC §5.4). MIRRORS site/src/lib/score.ts.
The score ranks who to approach first. It is not a revenue estimate."""

from __future__ import annotations

import json
import logging
import math
from typing import Any, Mapping, Sequence

import numpy as np
import pandas as pd

from .. import seed
from ..paths import INTERIM
from .geo import EARTH_KM

log = logging.getLogger("seuil.build.scoring")


def round1(x: float) -> float:
    """Round half up to 1 decimal; identical to score.ts round1 (floor(x*10 + 0.5) / 10)."""
    return math.floor(x * 10 + 0.5) / 10


def size_component(mw: float, min_mw: float = 1.0, max_mw: float = 5.0) -> float:
    v = ((mw - min_mw) / (max_mw - min_mw)) * 100
    return min(100.0, max(0.0, v))


def cluster_component(count: int) -> float:
    return min(100.0, count * 10.0)


def score(c: Mapping[str, float], w: Mapping[str, float]) -> float:
    total = w["size"] + w["sun"] + w["cluster"]
    if total <= 0:
        return 0.0
    raw = (w["size"] * c["size"] + w["sun"] * c["sun"] + w["cluster"] * c["cluster"]) / total
    return round1(raw)


def rank_ids(items: Sequence[Mapping[str, Any]]) -> dict[str, int]:
    """Rank by score desc, then MW desc, then id asc (same as score.ts rankIds)."""
    ordered = sorted(items, key=lambda it: (-it["score"], -it["mw"], it["id"]))
    return {it["id"]: i + 1 for i, it in enumerate(ordered)}


def percentile_rank(values: Mapping[str, float]) -> dict[str, float]:
    """0 for the lowest, 100 for the highest; ties share the average position."""
    keys = list(values)
    v = np.array([values[k] for k in keys], dtype=float)
    n = len(v)
    out = {}
    for k, x in zip(keys, v):
        less = float((v < x).sum())
        equal = float((v == x).sum())
        out[k] = 100.0 * (less + 0.5 * (equal - 1)) / (n - 1) if n > 1 else 50.0
    return out


def _haversine_matrix(lat1: np.ndarray, lon1: np.ndarray, lat2: np.ndarray, lon2: np.ndarray) -> np.ndarray:
    p1, p2 = np.radians(lat1)[:, None], np.radians(lat2)[None, :]
    dphi = p2 - p1
    dl = np.radians(lon2)[None, :] - np.radians(lon1)[:, None]
    a = np.sin(dphi / 2) ** 2 + np.cos(p1) * np.cos(p2) * np.sin(dl / 2) ** 2
    return 2 * EARTH_KM * np.arcsin(np.sqrt(np.clip(a, 0, 1)))


def neighbour_counts(targets: pd.DataFrame, pool: pd.DataFrame, radius_km: float) -> np.ndarray:
    """For each target, the number of OTHER pool sites within radius (raw commune centres)."""
    d = _haversine_matrix(targets["lat_raw"].to_numpy(), targets["lon_raw"].to_numpy(), pool["lat_raw"].to_numpy(), pool["lon_raw"].to_numpy())
    within = d <= radius_km
    same = targets["id"].to_numpy()[:, None] == pool["id"].to_numpy()[None, :]
    return (within & ~same).sum(axis=1)


def single_linkage(df: pd.DataFrame, radius_km: float) -> np.ndarray:
    """Cluster labels (0..k-1) by single linkage at radius_km (union-find over pairs within radius)."""
    n = len(df)
    parent = list(range(n))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    d = _haversine_matrix(df["lat_raw"].to_numpy(), df["lon_raw"].to_numpy(), df["lat_raw"].to_numpy(), df["lon_raw"].to_numpy())
    ii, jj = np.where(np.triu(d <= radius_km, k=1))
    for i, j in zip(ii, jj):
        ri, rj = find(int(i)), find(int(j))
        if ri != rj:
            parent[max(ri, rj)] = min(ri, rj)
    roots = [find(i) for i in range(n)]
    relabel = {r: k for k, r in enumerate(sorted(set(roots)))}
    return np.array([relabel[r] for r in roots])


def compute(big: pd.DataFrame, dept_yield: Mapping[str, float], weights: Mapping[str, float], radius_km: float) -> pd.DataFrame:
    focus = big[big["band"].eq("focus")].copy()
    solar_pool = big[big["tech"].eq("solar")]
    focus["cluster_n"] = neighbour_counts(focus, solar_pool, radius_km)
    sun_pct = percentile_rank(dept_yield)
    focus["yield_kwh_kwp"] = focus["dept"].map(dept_yield)
    focus["s_size"] = [size_component(m) for m in focus["mw"]]
    focus["s_sun"] = focus["dept"].map(sun_pct).astype(float)
    focus["s_cluster"] = [cluster_component(int(n)) for n in focus["cluster_n"]]
    focus["score"] = [score({"size": a, "sun": b, "cluster": c}, weights) for a, b, c in zip(focus["s_size"], focus["s_sun"], focus["s_cluster"])]
    items = focus[["id", "mw", "score"]].to_dict("records")
    ranks = rank_ids(items)
    focus["rank_national"] = focus["id"].map(ranks)
    focus["rank_in_dept"] = 0
    for dept, g in focus.groupby("dept"):
        r = rank_ids(g[["id", "mw", "score"]].to_dict("records"))
        focus.loc[g.index, "rank_in_dept"] = g["id"].map(r)
    # Clusters: single linkage at the radius among 1–5 MW SOLAR sites (wind sites carry no cluster id).
    fs = focus[focus["tech"].eq("solar")]
    labels = single_linkage(fs, radius_km)
    focus["cluster_id"] = pd.Series(labels, index=fs.index).reindex(focus.index)
    sizes = focus["cluster_id"].map(focus["cluster_id"].value_counts())
    focus["cluster_size"] = sizes
    return focus


def run() -> pd.DataFrame:
    a = seed.assumptions()
    weights = {k: v["value"] for k, v in a["score_weights"].items()}
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    dept_yield = json.loads((INTERIM / "dept_yield.json").read_text())
    focus = compute(big, dept_yield, weights, a["cluster_radius_km"])
    cols = ["id", "yield_kwh_kwp", "cluster_n", "s_size", "s_sun", "s_cluster", "score", "rank_national", "rank_in_dept", "cluster_id", "cluster_size"]
    focus[cols].to_pickle(INTERIM / "scores.pkl")
    cs = focus["cluster_size"].dropna()
    log.info("scored %d sites; score median %.1f; clusters %d (largest %d, ≥3 sites: %d)",
             len(focus), focus["score"].median(), focus["cluster_id"].nunique(), int(cs.max()), int((focus.drop_duplicates("cluster_id")["cluster_size"] >= 3).sum()))
    return focus
