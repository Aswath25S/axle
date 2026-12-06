import math

import pandas as pd

from seuil.build.aggregates import UNASSIGNED, aggregate
from seuil.build.geo import haversine_km, is_mainland, jitter


def test_mainland_filter_excludes_corsica_and_overseas():
    assert is_mainland("84", "01")
    assert is_mainland("11", "75")
    assert not is_mainland("94", "2A")
    assert not is_mainland("94", "2B")
    assert not is_mainland("01", "971")   # Guadeloupe
    assert not is_mainland("04", "974")   # La Réunion
    assert not is_mainland("06", "976")   # Mayotte
    assert not is_mainland("", "")         # national-level aggregate rows
    assert not is_mainland("93", "2A")     # defensive: Corsican department code


def test_haversine_known_distance():
    # Paris (Notre-Dame) to Lyon (Bellecour) ≈ 392 km
    assert abs(haversine_km(48.853, 2.3499, 45.7578, 4.832) - 392) < 3


def test_jitter_deterministic_and_bounded():
    lat, lon = 44.0, 4.0
    a = jitter("17W000002342376I", lat, lon)
    b = jitter("17W000002342376I", lat, lon)
    assert a == b
    for i in range(2000):
        jl, jo = jitter(f"EIC{i:06d}", lat, lon)
        assert haversine_km(lat, lon, jl, jo) <= 1.5
    assert jitter("A", lat, lon) != jitter("B", lat, lon)


def test_under_36kw_aggregation_sums_installation_counts():
    home = pd.DataFrame({
        "tech": ["solar", "solar", "wind_onshore", "solar"],
        "kw": [300.0, 150.0, 20.0, 50.0],
        "n_installations": [40, 12, 1, 10],
        "dept": ["13", "13", "13", ""],
    })
    empty = pd.DataFrame({"tech": [], "kw": [], "dept": [], "band": []})
    out = aggregate(home, empty.drop(columns="band"), empty)
    h = out["national"]["home"]
    assert h["count"] == 63 and math.isclose(h["mw"], 0.52)
    assert out["by_dept"]["13"]["home"]["count"] == 53
    assert out["by_dept"]["13"]["home"]["wind_count"] == 1
    assert out["by_dept"][UNASSIGNED]["home"]["count"] == 10
    # department sums reconcile with the national total (incl. the unassigned bucket)
    assert sum(d["home"]["count"] for d in out["by_dept"].values()) == h["count"]
