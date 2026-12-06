"""`seuil build sites`: filter, band, rule status, locations (SPEC §5.1)."""

from __future__ import annotations

import hashlib
import json
import logging
from typing import Any

import pandas as pd

from .. import config, seed
from ..fetch import register as R
from ..paths import INTERIM
from .bands import band_for_kw, rule_info
from .geo import is_mainland, jitter
from .locate import CommuneLocator

log = logging.getLogger("seuil.build.sites")
COL = config.REGISTER_COLUMNS


def load_register() -> pd.DataFrame:
    raw = pd.read_csv(R.CSV_PATH, sep=";", dtype=str, keep_default_na=False, encoding="utf-8")
    df = pd.DataFrame({ours: raw[theirs] for ours, theirs in COL.items()})
    df["commissioned"] = raw["dateMiseEnservice (format date)"].replace("", None)
    for c in ("kw", "kw_connection", "n_installations"):
        df[c] = pd.to_numeric(df[c].str.replace(",", ".", regex=False), errors="coerce")
    df["is_aggregate"] = df["name"].eq(config.AGGREGATE_NAME)
    return df


def tech_of(filiere: str, technology: str) -> str | None:
    if technology in config.EXCLUDED_TECH:
        return None
    if filiere == config.FILIERE_SOLAR:
        return "solar"
    if filiere == config.FILIERE_WIND:
        return "wind_onshore"
    return None


def stable_id(row: pd.Series) -> str:
    if row["eic"]:
        return row["eic"]
    key = "|".join(str(row[c]) for c in ("name", "insee", "kw", "commissioned", "filiere"))
    return "H" + hashlib.sha256(key.encode()).hexdigest()[:15]


def _step(log_rows: list[dict[str, Any]], step: str, df: pd.DataFrame, note: str = "") -> None:
    n_inst = int(df["n_installations"].where(df["is_aggregate"], 1).fillna(0).sum())
    entry = {"step": step, "rows": int(len(df)), "installations": n_inst, "mw": round(float(df["kw"].sum()) / 1000, 3)}
    if note:
        entry["note"] = note
    log_rows.append(entry)
    log.info("%-48s rows=%7d installations=%9d MW=%10.1f", step, entry["rows"], n_inst, entry["mw"])


def run() -> dict[str, Any]:
    rule = seed.rule()
    thresholds = rule["thresholds"]
    df = load_register()
    steps: list[dict[str, Any]] = []
    _step(steps, "All register rows (all filières, all territories)", df)

    df["tech"] = [tech_of(f, t) for f, t in zip(df["filiere"], df["technology"])]
    df = df[df["tech"].notna()].copy()
    _step(steps, "Solar and onshore wind", df, "filière Solaire (excl. Thermodynamique) or Eolien (excl. offshore)")

    in_service = ~df["regime"].isin(config.REGIME_EXCLUDED) & df["date_disconnection"].eq("")
    df = df[in_service].copy()
    _step(steps, "In service", df, "regime ≠ 'En retrait provisoire' and no disconnection date")

    df["mainland"] = [is_mainland(r, d) for r, d in zip(df["region_code"], df["dept"])]
    df = df[df["mainland"]].copy()
    _step(steps, "Mainland (excl. Corsica and overseas)", df)

    home = df[df["is_aggregate"]].copy()
    ind = df[~df["is_aggregate"]].copy()
    _step(steps, "Aggregated under-36 kW rows (home band)", home)
    _step(steps, "Individual installations (≥ 36 kW)", ind)

    ind["band"] = [band_for_kw(k, thresholds) for k in ind["kw"]]
    no_band = ind[ind["band"].isna()]
    if len(no_band):
        log.warning("%d individual rows without a band (missing capacity) dropped", len(no_band))
    ind = ind[ind["band"].notna()].copy()
    _step(steps, "Individual installations with a capacity and band", ind)

    big = ind[ind["band"].isin(["focus", "mid", "large"])].copy()
    commercial = ind[ind["band"].eq("commercial")].copy()
    _step(steps, "Individual installations ≥ 1 MW", big)
    for b in ("focus", "mid", "large"):
        _step(steps, f"  band {b}", big[big["band"].eq(b)])
    for t in ("solar", "wind_onshore"):
        _step(steps, f"  ≥ 1 MW {t}", big[big["tech"].eq(t)])

    # ---- locations (commune centre) -------------------------------------------------------
    loc = CommuneLocator()
    places = [loc.locate(i or None, j or None) for i, j in zip(big["insee"], big["insee_implantation"])]
    big["lat_raw"] = [p.lat if p else None for p in places]
    big["lon_raw"] = [p.lon if p else None for p in places]
    big["loc_method"] = [p.method if p else None for p in places]
    big["id"] = big.apply(stable_id, axis=1)
    per_commune = big.groupby("insee")["id"].transform("count")
    disp = [
        jitter(i, la, lo) if (la is not None and n > 1) else (la, lo)
        for i, la, lo, n in zip(big["id"], big["lat_raw"], big["lon_raw"], per_commune)
    ]
    big["lat"] = [d[0] for d in disp]
    big["lon"] = [d[1] for d in disp]
    big["loc_precision"] = "commune_centre"
    rs = [rule_info(b, rule) for b in big["band"]]
    big["rule_status"] = [r[0] for r in rs]
    big["rule_date"] = [r[1] for r in rs]
    big["mw"] = big["kw"] / 1000
    big["voltage"] = big["voltage"].replace("", None)
    big["grid_operator"] = big["grid_operator"].replace("", None)

    unlocated = big[big["lat_raw"].isna()][["id", "name", "insee", "insee_implantation", "commune", "dept", "kw"]]
    located_share = 1 - len(unlocated) / max(1, len(big))
    log.info("≥1 MW located: %.2f%% (%d unlocated)", located_share * 100, len(unlocated))
    method_counts = big["loc_method"].fillna("unlocated").value_counts().to_dict()

    # Aggregate rows / commercial rows that cannot be placed in a department are logged.
    home_no_dept = home[home["dept"].eq("")]
    cols = ["id", "name", "tech", "kw", "mw", "band", "rule_status", "rule_date", "commissioned", "grid_operator", "voltage",
            "insee", "commune", "dept", "dept_name", "region_code", "region", "lat", "lon", "lat_raw", "lon_raw", "loc_precision", "loc_method"]
    big[cols].to_pickle(INTERIM / "sites_1mw.pkl")
    commercial[["tech", "kw", "dept", "dept_name", "region", "insee", "commissioned"]].to_pickle(INTERIM / "commercial.pkl")
    home[["tech", "kw", "n_installations", "dept", "dept_name", "region", "insee"]].to_pickle(INTERIM / "home.pkl")

    # Register-level totals for validation (mainland solar incl. aggregates).
    totals = {
        "mainland_solar_mw_all_rows": round(float(df.loc[df["tech"].eq("solar"), "kw"].sum()) / 1000, 3),
        "mainland_wind_onshore_mw_all_rows": round(float(df.loc[df["tech"].eq("wind_onshore"), "kw"].sum()) / 1000, 3),
        "home_rows_without_dept": int(len(home_no_dept)),
        "home_installations_without_dept": int(home_no_dept["n_installations"].sum()),
        "home_mw_without_dept": round(float(home_no_dept["kw"].sum()) / 1000, 3),
        "commissioned_missing_share_1mw": round(float(big["commissioned"].isna().mean()), 4),
        "confidential_names_1mw": int(big["name"].eq(config.CONFIDENTIAL_NAME).sum()),
        "located_share_1mw": round(located_share, 4),
        "location_methods_1mw": method_counts,
        "unlocated_1mw": int(len(unlocated)),
    }
    (INTERIM / "funnel_log.json").write_text(json.dumps({"steps": steps, "totals": totals}, indent=2, ensure_ascii=False))
    (INTERIM / "unlocated.json").write_text(unlocated.to_json(orient="records", force_ascii=False, indent=1))
    return totals
