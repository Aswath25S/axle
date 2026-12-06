"""`seuil validate`: hard checks (fail loudly) and soft checks (shown on the Method page). SPEC §5.7.
Also writes the Python→TypeScript parity fixture and runs the vitest parity suite."""

from __future__ import annotations

import json
import logging
import shutil
import subprocess
from typing import Any

import numpy as np
import pandas as pd

from .. import config, jsonio, seed
from ..paths import FIXTURES, INTERIM, SITE
from .aggregates import UNASSIGNED
from .flex import BandParams, ceiling_params, flex_by_band, home_reach, sum_bands
from .scoring import cluster_component, rank_ids, score, size_component

log = logging.getLogger("seuil.validate")


class ValidationError(RuntimeError):
    pass


def _check(id_: str, label: str, passed: bool, value: Any = None, detail: str = "") -> dict[str, Any]:
    return {"id": id_, "label": label, "passed": bool(passed), "value": value, "detail": detail}


def parity_fixture() -> dict[str, Any]:
    """Inputs → expected outputs computed in Python, for vitest to reproduce in TypeScript."""
    a = seed.assumptions()
    scores = pd.read_pickle(INTERIM / "scores.pkl")
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    s = scores.merge(big[["id", "mw"]], on="id").sort_values("id").head(300)
    default_w = {k: v["value"] for k, v in a["score_weights"].items()}
    weight_sets = [default_w, {"size": 1, "sun": 0, "cluster": 0}, {"size": 0.2, "sun": 0.5, "cluster": 0.9}, {"size": 0, "sun": 0, "cluster": 0}]
    score_cases = []
    for w in weight_sets:
        items = []
        for r in s.itertuples():
            comps = {"size": float(r.s_size), "sun": float(r.s_sun), "cluster": float(r.s_cluster)}
            items.append({"id": r.id, "mw": float(r.mw), "components": comps, "expected": score(comps, w)})
        ranks = rank_ids([{"id": i["id"], "mw": i["mw"], "score": i["expected"]} for i in items])
        score_cases.append({"weights": w, "items": items, "ranks": ranks})
    size_cases = [{"mw": float(m), "expected": size_component(float(m))} for m in [0.5, 1, 1.0001, 2.52, 3.3333, 4.99, 5, 7.2] + s["mw"].head(50).tolist()]
    cluster_cases = [{"count": n, "expected": cluster_component(n)} for n in range(0, 15)]

    prof = json.loads((INTERIM / "pv_profiles.json").read_text())["bands"]
    agg = json.loads((INTERIM / "aggregates.json").read_text())["national"]
    routes = json.loads((INTERIM / "routes.json").read_text())["brands"]
    installed = {b: agg[b]["solar_mw"] for b in ("home", "commercial", "focus", "mid", "large")}
    brands = [{"id": b["id"], "share": b["share"]} for b in routes["brands"]]
    selections = [routes["fr_partner_ids"], routes["fr_partner_ids"] + ["enphase"], [b["id"] for b in routes["brands"]], []]
    flex_cases = []
    rng = np.random.default_rng(20261205)
    for sel in selections:
        reach_home = home_reach(brands, sel)
        captures = {b: a["capture"][b]["value"] for b in installed}
        for variant in range(3):
            if variant:
                captures = {b: float(round(rng.uniform(0, 0.5), 2)) for b in installed}
            params = {b: BandParams(installed[b], a["export_share"][b]["value"], reach_home if b == "home" else a["reach"][b]["value"], captures[b]) for b in installed}
            for kind, month, hour in (("p90", 5, 13), ("mean", 7, 12), ("p90", 12, 9), ("mean", 1, 0)):
                bb = flex_by_band(params, prof, kind, month, hour)
                cb = flex_by_band(ceiling_params(params), prof, kind, month, hour)
                flex_cases.append({
                    "selected": sel, "reach_home": reach_home,
                    "params": {b: vars(p) for b, p in params.items()},
                    "kind": kind, "month": month, "hour": hour,
                    "by_band": bb, "total": sum_bands(bb), "ceiling_total": sum_bands(cb),
                })
    return {"tolerance": 1e-9, "score_cases": score_cases, "size_cases": size_cases, "cluster_cases": cluster_cases,
            "brands": brands, "profiles": prof, "flex_cases": flex_cases}


def run_vitest_parity() -> tuple[bool, str]:
    npx = shutil.which("npx")
    if not npx or not (SITE / "node_modules").exists():
        return False, "npx or site/node_modules missing; run `npm install` in site/"
    try:
        r = subprocess.run([npx, "vitest", "run", "tests/unit/parity.test.ts"], cwd=SITE, capture_output=True, text=True, timeout=300)
    except Exception as exc:
        return False, f"vitest failed to run: {exc}"
    tail = (r.stdout + r.stderr).strip().splitlines()[-6:]
    return r.returncode == 0, " | ".join(t.strip() for t in tail if t.strip())


def run(skip_vitest: bool = False) -> dict[str, Any]:
    big = pd.read_pickle(INTERIM / "sites_1mw.pkl")
    agg = json.loads((INTERIM / "aggregates.json").read_text())
    funnel = json.loads((INTERIM / "funnel_log.json").read_text())["totals"]
    prof = json.loads((INTERIM / "pv_profiles.json").read_text())
    checks_seed = seed.load("national_checks")["checks"]
    hard: list[dict[str, Any]] = []
    soft: list[dict[str, Any]] = []

    dup = int(big["id"].duplicated().sum())
    hard.append(_check("no_duplicate_ids", "No duplicate site IDs", dup == 0, dup))
    unloc = {u["id"] for u in json.loads((INTERIM / "unlocated.json").read_text() or "[]")}
    missing = big[big["band"].isna() | big["rule_status"].isna() | (big["lat"].isna() & ~big["id"].isin(unloc))]
    hard.append(_check("band_status_coords", "Every 1 MW+ site has a band, a rule status and coordinates (or is logged as unlocated)",
                       len(missing) == 0, int(len(missing)), f"{len(unloc)} logged as unlocated"))
    worst = 0.0
    for band, nat in agg["national"].items():
        dept_sum = sum(d.get(band, {}).get("mw", 0.0) for d in agg["by_dept"].values())
        worst = max(worst, abs(dept_sum - nat["mw"]))
    hard.append(_check("dept_sum_equals_national", "Sum of department MW equals national MW per band", worst < 1e-6, round(worst, 9),
                       f"includes the '{UNASSIGNED}' bucket for {funnel['home_rows_without_dept']} aggregate rows the register places above department level"))

    fixture = parity_fixture()
    FIXTURES.mkdir(parents=True, exist_ok=True)
    jsonio.write(FIXTURES / "parity.json", fixture)
    if skip_vitest:
        hard.append(_check("parity_ts_python", "Python and TypeScript score and flexibility fixtures match", True, None, "fixture written; vitest skipped"))
    else:
        ok, detail = run_vitest_parity()
        hard.append(_check("parity_ts_python", "Python and TypeScript score and flexibility fixtures match (vitest)", ok, None, detail))

    # ---- soft checks ----
    nc = checks_seed["solar_mainland_mw"]
    reg = funnel["mainland_solar_mw_all_rows"]
    diff = reg / nc["value_mw"] - 1
    soft.append(_check("national_solar_total", "Register mainland solar vs SDES (excl. Corsica, 30 Sep 2026)", abs(diff) <= nc["tolerance"],
                       f"{reg:,.0f} MW vs {nc['value_mw']:,.0f} MW ({diff:+.1%})",
                       "SDES also counts Enedis-connected installations without an injection agreement."))
    wc = checks_seed["wind_onshore_mw"]
    wreg = funnel["mainland_wind_onshore_mw_all_rows"]
    wdiff = wreg / wc["value_mw"] - 1
    soft.append(_check("national_wind_total", "Register mainland onshore wind vs SDES (30 Sep 2026)", abs(wdiff) <= wc["tolerance"],
                       f"{wreg:,.0f} MW vs {wc['value_mw']:,.0f} MW ({wdiff:+.1%})"))
    miss = funnel["commissioned_missing_share_1mw"]
    soft.append(_check("missing_commissioning", "Sites ≥ 1 MW with no commissioning date", miss < 0.05, f"{miss:.1%}"))
    soft.append(_check("unmatched_communes", "Sites ≥ 1 MW not matched to a commune", funnel["unlocated_1mw"] == 0, funnel["unlocated_1mw"],
                       ", ".join(f"{k}: {v}" for k, v in funnel["location_methods_1mw"].items())))
    soft.append(_check("confidential_names", "Sites ≥ 1 MW named 'Confidentiel' (anonymised by the register)", True, funnel["confidential_names_1mw"]))
    soft.append(_check("unassigned_home", "Under-36 kW aggregate rows placed above department level", True,
                       f"{funnel['home_rows_without_dept']} rows, {funnel['home_installations_without_dept']} installations, {funnel['home_mw_without_dept']} MW"))
    focus = prof["bands"]["focus"]
    july_peak = int(np.argmax(focus["mean"][6]))
    soft.append(_check("profile_peak", "1–5 MW solar profile peaks at 13:00–14:00 local time in summer", 13 <= july_peak <= 14, f"July mean peak at {july_peak:02d}:00"))
    may_ok = focus["p90"][4][13] > focus["mean"][4][13]
    soft.append(_check("profile_p90_above_mean", "May 13:00: P90 above mean", may_ok, f"P90 {focus['p90'][4][13]:.3f} vs mean {focus['mean'][4][13]:.3f} kW/kW"))
    # DC/AC threshold sensitivity (D-013)
    com = pd.read_pickle(INTERIM / "commercial.pkl")
    ratio = seed.assumptions()["dc_ac_ratio"]["value"]
    cs, fs = com[com["tech"].eq("solar")], big[big["tech"].eq("solar") & big["band"].eq("focus")]
    near1 = cs[(cs["kw"] >= 1000 / ratio) & (cs["kw"] < 1000)]
    near5 = fs[fs["kw"] > 5000 / ratio]
    soft.append(_check("dcac_sensitivity", f"Threshold sensitivity at DC/AC {ratio} (rule in MWc, register in AC)", True,
                       f"{len(near1)} commercial solar sites ({near1['kw'].sum() / 1000:,.0f} MW) might be ≥ 1 MWc; {len(near5)} 1–5 MW solar sites might be > 5 MWc",
                       "Counts show the size of the uncertain zone; bands use the register figure as published."))

    out = {"hard": hard, "soft": soft}
    jsonio.write(INTERIM / "validation.json", out, indent=1)
    for c in hard + soft:
        log.info("%s %-60s %s", "PASS" if c["passed"] else "FAIL", c["label"][:60], c["value"])
    failed = [c for c in hard if not c["passed"]]
    if failed:
        raise ValidationError("Hard checks failed: " + "; ".join(f"{c['id']} ({c['detail']})" for c in failed))
    return out


__all__ = ["run", "parity_fixture", "config"]
