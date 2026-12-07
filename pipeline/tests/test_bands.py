import pytest

from seuil import seed
from seuil.build.bands import band_for_kw, rule_info

T = seed.rule()["thresholds"]


@pytest.mark.parametrize(
    "kw,band",
    [
        (36.0, "commercial"),       # 36 kW inclusive lower bound of commercial
        (35.99, "home"),
        (999.99, "commercial"),
        (1000.0, "focus"),          # exactly 1 MW → covered from 1 Mar 2027
        (4999.0, "focus"),
        (5000.0, "focus"),          # exactly 5 MW → March group ("supérieure à 5" is strict)
        (5000.01, "mid"),
        (9999.99, "mid"),
        (10000.0, "large"),         # exactly 10 MW was already covered ("≥ 10")
        (250000.0, "large"),
    ],
)
def test_band_boundaries(kw, band):
    assert band_for_kw(kw, T) == band


def test_missing_capacity_has_no_band():
    assert band_for_kw(float("nan"), T) is None
    assert band_for_kw(None, T) is None


def test_rule_status_and_dates():
    r = seed.rule()
    assert rule_info("focus", r) == ("Covered from 1 Mar 2027", "2027-03-01")
    assert rule_info("mid", r) == ("Can be asked to stop since 1 Dec 2026", "2026-12-01")
    assert rule_info("large", r)[1] is None
    assert rule_info("commercial", r)[0] == "Not covered"
