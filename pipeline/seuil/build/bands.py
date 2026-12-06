"""Band and rule-status mapping from rule.yaml thresholds (SPEC §2). Never hard-code thresholds."""

from __future__ import annotations

from typing import Any

BAND_ORDER = ["home", "commercial", "focus", "mid", "large"]


def _above(kw: float, bound: float | None, inclusive: bool) -> bool:
    if bound is None:
        return True
    return kw >= bound if inclusive else kw > bound


def _below(kw: float, bound: float | None, inclusive: bool) -> bool:
    if bound is None:
        return True
    return kw <= bound if inclusive else kw < bound


def band_for_kw(kw: float, thresholds: dict[str, Any]) -> str | None:
    """Return the band id for an individual installation's capacity in kW, or None if no band matches."""
    if kw is None or kw != kw:  # NaN
        return None
    for band in BAND_ORDER:
        t = thresholds[band]
        if _above(kw, t.get("min_kw"), t.get("min_inclusive", True)) and _below(kw, t.get("max_kw"), t.get("max_inclusive", False)):
            return band
    return None


def rule_info(band: str, rule: dict[str, Any]) -> tuple[str, str | None]:
    b = rule["bands"][band]
    return b["rule_status"], b["rule_date"]
