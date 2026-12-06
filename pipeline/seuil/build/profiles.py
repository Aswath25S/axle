"""`seuil build profiles`: PVGIS per department → capacity-weighted band output profiles (SPEC §4.4, §5.3).

Profiles are kW of output per kW installed (0–1), indexed [month 1–12][local hour 0–23] in Europe/Paris time.
"""

from __future__ import annotations

import json
import logging
from typing import Any

import numpy as np
import pandas as pd

from .. import seed
from ..fetch import geojson as G
from ..fetch import pvgis
from ..paths import INTERIM
from .aggregates import UNASSIGNED
from .geo import is_mainland
from .locate import CommuneLocator

log = logging.getLogger("seuil.build.profiles")
TZ = "Europe/Paris"
SOLAR_BANDS = ["focus", "mid", "large", "commercial", "home"]


def mainland_depts() -> list[dict[str, str]]:
    gj = json.loads(G.PATH.read_text())
    out = []
    for f in gj["features"]:
        code = f["properties"]["code"]
        if code in ("2A", "2B"):
            continue
        out.append({"code": code, "name": f["properties"]["nom"]})
    return sorted(out, key=lambda d: d["code"])


def dept_coordinates() -> dict[str, dict[str, Any]]:
    """Capacity-weighted centroid of each department's solar sites ≥ 36 kW (raw commune centres);
    fallback: mean of the department's commune centres."""
    loc = CommuneLocator()
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    com = pd.read_pickle(INTERIM / "commercial.pkl")
    big_s = big[big["tech"].eq("solar")][["dept", "kw", "lat_raw", "lon_raw"]]
    com_s = com[com["tech"].eq("solar")].copy()
    places = [loc.locate(i or None) for i in com_s["insee"]]
    com_s["lat_raw"] = [p.lat if p else np.nan for p in places]
    com_s["lon_raw"] = [p.lon if p else np.nan for p in places]
    pts = pd.concat([big_s, com_s[["dept", "kw", "lat_raw", "lon_raw"]]]).dropna(subset=["lat_raw", "lon_raw", "kw"])
    communes = pd.DataFrame(json.loads((G.PATH.parent.parent / "communes" / "communes.json").read_text()))
    communes["lat"] = communes["centre"].map(lambda c: c["coordinates"][1] if isinstance(c, dict) else np.nan)
    communes["lon"] = communes["centre"].map(lambda c: c["coordinates"][0] if isinstance(c, dict) else np.nan)
    out: dict[str, dict[str, Any]] = {}
    for d in mainland_depts():
        g = pts[pts["dept"].eq(d["code"])]
        if len(g) and g["kw"].sum() > 0:
            w = g["kw"] / g["kw"].sum()
            out[d["code"]] = {"lat": float((g["lat_raw"] * w).sum()), "lon": float((g["lon_raw"] * w).sum()),
                              "method": "capacity_weighted_solar_ge36kw", "n_sites": int(len(g))}
        else:
            c = communes[communes["codeDepartement"].eq(d["code"])]
            out[d["code"]] = {"lat": float(c["lat"].mean()), "lon": float(c["lon"].mean()), "method": "dept_commune_mean", "n_sites": 0}
    (INTERIM / "pvgis_coords.json").write_text(json.dumps(out, indent=1))
    return out


def fetch_all(coords: dict[str, dict[str, Any]] | None = None) -> None:
    coords = coords or dept_coordinates()
    for i, (dept, c) in enumerate(sorted(coords.items()), 1):
        pvgis.fetch_dept(dept, c["lat"], c["lon"])
        if i % 10 == 0:
            log.info("PVGIS %d/%d", i, len(coords))


def hourly_local(data: dict[str, Any]) -> pd.Series:
    """PVGIS hourly JSON → Series of kW per kWp indexed by Europe/Paris local timestamps (hour floor)."""
    h = data["outputs"]["hourly"]
    t = pd.to_datetime([r["time"] for r in h], format="%Y%m%d:%H%M", utc=True).floor("h")
    p = np.array([r["P"] for r in h], dtype=float) / 1000.0
    return pd.Series(p, index=t.tz_convert(TZ))


def month_hour_stats(s: pd.Series) -> tuple[list[list[float]], list[list[float]]]:
    """[12][24] mean and P90 across days, grouping by local month and local hour."""
    df = pd.DataFrame({"v": s.values, "m": s.index.month, "h": s.index.hour})
    g = df.groupby(["m", "h"])["v"]
    mean = g.mean().unstack(fill_value=0.0).reindex(index=range(1, 13), columns=range(24), fill_value=0.0)
    p90 = g.quantile(0.9).unstack(fill_value=0.0).reindex(index=range(1, 13), columns=range(24), fill_value=0.0)
    return mean.values.tolist(), p90.values.tolist()


def band_weights() -> dict[str, dict[str, float]]:
    agg = json.loads((INTERIM / "aggregates.json").read_text())
    out: dict[str, dict[str, float]] = {b: {} for b in SOLAR_BANDS}
    for dept, bands in agg["by_dept"].items():
        if dept == UNASSIGNED:
            continue
        for b in SOLAR_BANDS:
            mw = bands.get(b, {}).get("solar_mw", 0.0)
            if mw > 0:
                out[b][dept] = mw
    return out


def run() -> dict[str, Any]:
    coords = dept_coordinates()
    fetch_all(coords)
    series = {d: hourly_local(pvgis.load(d)) for d in sorted(coords)}
    # Department annual yield: kWh per kWp per year (mean over the 5 years).
    years = 5
    dept_yield = {d: round(float(s.sum()) / years, 2) for d, s in series.items()}
    frame = pd.DataFrame(series)  # aligned on identical timestamps
    weights = band_weights()
    profiles: dict[str, Any] = {}
    nat_series: dict[str, pd.Series] = {}
    for b in SOLAR_BANDS:
        w = pd.Series(weights[b]).reindex(frame.columns).fillna(0.0)
        if w.sum() <= 0:
            continue
        s = (frame * w).sum(axis=1) / w.sum()
        nat_series[b] = s
        mean, p90 = month_hour_stats(s)
        profiles[b] = {"mean": [[round(v, 6) for v in row] for row in mean], "p90": [[round(v, 6) for v in row] for row in p90]}
    # Annual availability: hours/year when focus output ≥ 50% of its May-13:00 P90 value.
    a = seed.assumptions()["headline"]
    ref = profiles["focus"]["p90"][a["month"] - 1][a["hour"]]
    hours = float((nat_series["focus"] >= 0.5 * ref).sum()) / years
    out = {"bands": profiles, "availability_hours_50pct": round(hours, 1), "availability_ref": ref,
           "dept_coords": coords, "years": [2019, 2023], "params": pvgis.PARAMS}
    (INTERIM / "pv_profiles.json").write_text(json.dumps(out))
    (INTERIM / "dept_yield.json").write_text(json.dumps(dept_yield, indent=1))
    f = profiles["focus"]
    peak_h = int(np.argmax(f["mean"][6]))
    log.info("focus July mean peaks at %02d:00 local; May 13:00 mean=%.3f p90=%.3f; availability %.0f h/yr",
             peak_h, f["mean"][4][13], f["p90"][4][13], hours)
    return out


__all__ = ["run", "dept_coordinates", "fetch_all", "hourly_local", "month_hour_stats", "mainland_depts", "is_mainland"]
