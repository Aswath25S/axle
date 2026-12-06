import numpy as np
import pandas as pd
import pytest

from seuil.build.flex import BandParams, ceiling_params, flex_band_matrix, flex_by_band, home_reach, sum_bands
from seuil.build.profiles import hourly_local, month_hour_stats


def _profile(v):
    return [[v if 10 <= h <= 16 else 0.0 for h in range(24)] for _ in range(12)]


def test_flex_formula_on_fixture():
    params = {"focus": BandParams(1000.0, 1.0, 1.0, 0.15), "home": BandParams(500.0, 0.5, 0.06, 0.10)}
    prof = {"focus": {"p90": _profile(0.7)}, "home": {"p90": _profile(0.6)}}
    bb = flex_by_band(params, prof, "p90", 5, 13)
    assert bb["focus"] == pytest.approx(1000 * 0.7 * 1.0 * 1.0 * 0.15)
    assert bb["home"] == pytest.approx(500 * 0.6 * 0.5 * 0.06 * 0.10)
    assert sum_bands(bb) == pytest.approx(105 + 0.9)
    ceil = flex_by_band(ceiling_params(params), prof, "p90", 5, 13)
    assert ceil["home"] == pytest.approx(500 * 0.6 * 0.5)
    assert flex_by_band(params, prof, "p90", 5, 3)["focus"] == 0
    m = flex_band_matrix(params["focus"], prof["focus"]["p90"])
    assert len(m) == 12 and len(m[0]) == 24


def test_home_reach():
    brands = [{"id": "a", "share": 0.37}, {"id": "b", "share": 0.06}, {"id": "c", "share": None}]
    assert home_reach(brands, ["b"]) == pytest.approx(0.06)
    assert home_reach(brands, ["a", "b", "c"]) == pytest.approx(0.43)
    assert home_reach(brands, []) == 0


def _pvgis(times, p):
    return {"outputs": {"hourly": [{"time": t, "P": v} for t, v in zip(times, p)]}}


def test_pvgis_utc_to_paris_winter_and_summer():
    s = hourly_local(_pvgis(["20230115:1110", "20230715:1110"], [500.0, 800.0]))
    assert [ts.hour for ts in s.index] == [12, 13]  # UTC+1 in January, UTC+2 in July
    assert list(s.values) == [0.5, 0.8]


def test_pvgis_dst_transition_days():
    # Spring forward: 26 Mar 2023 00:10–02:10 UTC → 01:00, 03:00, 04:00 local (02:00 local doesn't exist)
    s = hourly_local(_pvgis(["20230326:0010", "20230326:0110", "20230326:0210"], [0, 0, 0]))
    assert [ts.hour for ts in s.index] == [1, 3, 4]
    # Fall back: 29 Oct 2023 00:10 and 01:10 UTC → both 02:00 local (repeated hour), distinct timestamps
    s = hourly_local(_pvgis(["20231029:0010", "20231029:0110"], [0, 0]))
    assert [ts.hour for ts in s.index] == [2, 2]
    assert s.index[0] != s.index[1]


def test_month_hour_stats_mean_and_p90():
    idx = pd.date_range("2023-05-01", periods=31 * 24, freq="h", tz="Europe/Paris")
    vals = np.where(idx.hour == 13, np.linspace(0.1, 1.0, len(idx)), 0.0)
    mean, p90 = month_hour_stats(pd.Series(vals, index=idx))
    assert mean[4][13] > 0 and p90[4][13] > mean[4][13]
    assert mean[4][3] == 0 and mean[0][13] == 0  # January absent → zeros
