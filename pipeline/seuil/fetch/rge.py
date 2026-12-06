"""ADEME list of RGE-certified companies (SPEC §4.5). Full CSV download, not the paginated API.
Only department-level counts of unique SIRETs are ever published."""

from __future__ import annotations

from pathlib import Path

from ..paths import RAW
from .common import download

DATASET = "liste-des-entreprises-rge-2"
# The dataset is a data-fair "virtual" dataset: there is no /full or /raw file. The CSV export is /lines,
# capped at 10,000 rows per request. Filtering server-side to the PV domain (≈6,100 rows) returns the
# complete set in one request; only non-identifying columns are selected (no names, addresses, phones).
URL = f"https://data.ademe.fr/data-fair/api/v1/datasets/{DATASET}/lines"
SELECT = "siret,code_postal,domaine,particulier,lien_date_debut,lien_date_fin"
PAGE = "https://data.ademe.fr/datasets/liste-des-entreprises-rge-2"
DATAGOUV = "https://www.data.gouv.fr/datasets/liste-des-entreprises-rge"
LICENCE = "Licence Ouverte / Etalab 2.0"
DIR = RAW / "rge"
PATH = DIR / "rge_full.csv"
PV_DOMAIN = "Panneaux solaires photovoltaïques"


def fetch(force: bool = False) -> Path:
    params = {"format": "csv", "size": 10000, "select": SELECT, "qs": f'domaine:"{PV_DOMAIN}"'}
    path = download(URL, PATH, LICENCE, params=params, force=force, timeout=900)
    return path


def expected_count() -> int:
    """Server-side row count for the PV domain, to check the single request was complete."""
    from .common import get_json

    d = get_json(URL, params={"size": 0, "qs": f'domaine:"{PV_DOMAIN}"'})
    return int(d["total"])
