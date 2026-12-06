"""National register of production and storage installations (RTE / ODRÉ via data.gouv.fr). SPEC §4.1."""

from __future__ import annotations

import json
from pathlib import Path

from ..paths import RAW
from .common import download, get_json

DATASET = "registre-national-installation-production-stockage-electricite-agrege"
ODRE = "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets"
CSV_URL = f"{ODRE}/{DATASET}/exports/csv"
CATALOG_URL = f"{ODRE}/{DATASET}"
GLOSSARY_URL = (
    "https://odre.opendatasoft.com/api/v2/catalog/datasets/"
    f"{DATASET}/attachments/11_glossaire_gpc_registre_des_installations_vrte_docx"
)
DATAGOUV_SLUG = "registre-national-des-installations-de-production-et-de-stockage-delectricite-au-30-09-2026"
DATAGOUV_URL = f"https://www.data.gouv.fr/datasets/{DATAGOUV_SLUG}"
LICENCE = "Licence Ouverte / Etalab 2.0"

DIR = RAW / "register"
CSV_PATH = DIR / "registre.csv"
CATALOG_PATH = DIR / "catalog.json"
GLOSSARY_PATH = DIR / "glossaire.docx"


def fetch(force: bool = False) -> Path:
    DIR.mkdir(parents=True, exist_ok=True)
    if force or not CATALOG_PATH.exists():
        cat = get_json(CATALOG_URL)
        CATALOG_PATH.write_text(json.dumps(cat, indent=2, ensure_ascii=False))
    cat = json.loads(CATALOG_PATH.read_text())
    m = cat["metas"]["default"]
    extra = {"title": m.get("title"), "modified": m.get("modified"), "records_count": m.get("records_count"), "datagouv": DATAGOUV_URL}
    # ODRÉ exports are ';'-delimited UTF-8; use_labels=true gives the camelCase glossary names as headers.
    download(CSV_URL, CSV_PATH, LICENCE, params={"use_labels": "true", "delimiter": ";"}, force=force, timeout=900, extra=extra)
    download(GLOSSARY_URL, GLOSSARY_PATH, LICENCE, force=force)
    return CSV_PATH


def as_of_title() -> str:
    cat = json.loads(CATALOG_PATH.read_text())
    return cat["metas"]["default"]["title"]
