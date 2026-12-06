from datetime import date

import pandas as pd

from seuil.build.routes import dedupe_installers, dept_of_postcode
from seuil.fetch.rge import PV_DOMAIN


def test_siret_dedup_and_expiry():
    df = pd.DataFrame({
        "siret": ["1", "1", "2", "3", "4"],
        "code_postal": ["13001", "13002", "69001", "75001", "33000"],
        "domaine": [PV_DOMAIN, PV_DOMAIN, PV_DOMAIN, "Etude solaire photovoltaïque", PV_DOMAIN],
        "lien_date_fin": ["2027-01-01", "2028-01-01", "2027-06-01", "2027-01-01", "2026-01-01"],
    })
    out = dedupe_installers(df, date(2026, 12, 5))
    assert sorted(out["siret"]) == ["1", "2"]  # one row per SIRET; study-only and expired excluded
    assert out.set_index("siret").loc["1", "code_postal"] == "13001"


def test_postcode_to_department():
    mapping = {"05110": "04"}  # cross-border postcode resolved by the commune mapping
    assert dept_of_postcode("05110", mapping) == "04"
    assert dept_of_postcode("13001", mapping) == "13"
    assert dept_of_postcode("97400", mapping) == "974"
    assert dept_of_postcode("20000", mapping) == "2A"
    assert dept_of_postcode("123", mapping) is None
