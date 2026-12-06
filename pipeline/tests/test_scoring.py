import pandas as pd
import pytest

from seuil.build.scoring import (
    cluster_component, compute, neighbour_counts, percentile_rank, rank_ids, round1, score, single_linkage, size_component,
)

W = {"size": 0.4, "sun": 0.3, "cluster": 0.3}


def test_components():
    assert size_component(1.0) == 0
    assert size_component(5.0) == 100
    assert size_component(3.0) == 50
    assert size_component(0.5) == 0 and size_component(7) == 100
    assert cluster_component(0) == 0 and cluster_component(4) == 40 and cluster_component(25) == 100


def test_round_half_up_not_bankers():
    assert round1(12.25) == 12.3
    assert round1(12.35) == 12.4
    assert round1(0.05) == 0.1


def test_score_and_normalised_weights():
    c = {"size": 50.0, "sun": 80.0, "cluster": 20.0}
    assert score(c, W) == round1(0.4 * 50 + 0.3 * 80 + 0.3 * 20)
    assert score(c, {"size": 2, "sun": 0, "cluster": 0}) == 50.0  # weights normalised by their sum
    assert score(c, {"size": 0, "sun": 0, "cluster": 0}) == 0.0


def test_rank_ties():
    items = [{"id": "b", "mw": 2, "score": 50}, {"id": "a", "mw": 2, "score": 50}, {"id": "c", "mw": 3, "score": 50}, {"id": "d", "mw": 1, "score": 90}]
    assert rank_ids(items) == {"d": 1, "c": 2, "a": 3, "b": 4}


def test_percentile_rank():
    p = percentile_rank({"x": 1000, "y": 1200, "z": 1400})
    assert p == {"x": 0.0, "y": 50.0, "z": 100.0}


def _sites():
    # three sites within a few km, one 40 km away, one wind site nearby
    rows = [
        ("A", "solar", "focus", 2.0, 44.00, 4.00, "30"),
        ("B", "solar", "focus", 4.0, 44.05, 4.00, "30"),   # 5.6 km from A
        ("C", "solar", "mid", 8.0, 44.10, 4.00, "30"),     # 11 km from A, 5.6 from B
        ("D", "solar", "focus", 1.5, 44.36, 4.00, "30"),   # 40 km away
        ("E", "wind_onshore", "focus", 3.0, 44.01, 4.00, "30"),
    ]
    return pd.DataFrame(rows, columns=["id", "tech", "band", "mw", "lat_raw", "lon_raw", "dept"])


def test_cluster_counting_on_fixture():
    df = _sites()
    focus = df[df["band"].eq("focus")]
    pool = df[df["tech"].eq("solar")]
    n = dict(zip(focus["id"], neighbour_counts(focus, pool, 15)))
    assert n == {"A": 2, "B": 2, "D": 0, "E": 3}  # other SOLAR ≥1 MW sites within 15 km; wind E is never a neighbour


def test_single_linkage_chains():
    df = pd.DataFrame({"lat_raw": [44.0, 44.12, 44.24, 45.0], "lon_raw": [4.0] * 4})  # 13.3 km steps chain; last far away
    labels = single_linkage(df, 15)
    assert labels[0] == labels[1] == labels[2] and labels[3] != labels[0]


def test_compute_end_to_end():
    out = compute(_sites(), {"30": 1300.0, "13": 1500.0, "59": 1000.0}, W, 15).set_index("id")
    assert set(out.index) == {"A", "B", "D", "E"}
    assert out.loc["A", "s_sun"] == pytest.approx(50.0)
    assert out.loc["B", "score"] == round1(0.4 * 75 + 0.3 * 50 + 0.3 * 20)
    assert out.loc["B", "rank_national"] == 1
    assert pd.isna(out.loc["E", "cluster_id"])  # wind sites are not clustered
    assert out.loc["A", "cluster_id"] == out.loc["B", "cluster_id"] and out.loc["A", "cluster_size"] == 2
