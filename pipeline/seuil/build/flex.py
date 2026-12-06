"""Flexibility maths (SPEC §6). MIRRORS site/src/lib/flex.ts — keep the two identical. Results are MW, never €.

    flex_MW[b][m][h] = installed_MW[b] × profile_k[b][m][h] × export_share[b] × reach[b] × capture[b]
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Mapping, Sequence

SIZED_BANDS = ["focus", "mid", "large", "commercial", "home"]
Matrix = Sequence[Sequence[float]]


@dataclass(frozen=True)
class BandParams:
    installed_mw: float
    export_share: float
    reach: float
    capture: float


def flex_band_at(p: BandParams, profile_value: float) -> float:
    # Same multiplication order as flex.ts so floats match exactly.
    return p.installed_mw * profile_value * p.export_share * p.reach * p.capture


def flex_band_matrix(p: BandParams, profile: Matrix) -> list[list[float]]:
    return [[flex_band_at(p, v) for v in row] for row in profile]


def flex_by_band(params: Mapping[str, BandParams], profiles: Mapping[str, Mapping[str, Matrix]], kind: str, month: int, hour: int) -> dict[str, float]:
    out: dict[str, float] = {}
    for b in SIZED_BANDS:
        p = params.get(b)
        prof = profiles.get(b, {}).get(kind)
        if p is None or prof is None:
            continue
        out[b] = flex_band_at(p, prof[month - 1][hour])
    return out


def sum_bands(by_band: Mapping[str, float]) -> float:
    s = 0.0
    for b in SIZED_BANDS:
        if b in by_band:
            s += by_band[b]
    return s


def ceiling_params(params: Mapping[str, BandParams]) -> dict[str, BandParams]:
    return {b: replace(p, reach=1.0, capture=1.0) for b, p in params.items() if b in SIZED_BANDS}


def home_reach(brands: Sequence[Mapping[str, object]], selected: Sequence[str]) -> float:
    sel = set(selected)
    s = 0.0
    for b in brands:
        share = b.get("share")
        if b.get("id") in sel and isinstance(share, (int, float)):
            s += float(share)
    return min(1.0, s)
