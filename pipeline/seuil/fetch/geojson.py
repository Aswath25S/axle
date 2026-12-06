"""Simplified department boundaries (gregoiredavid/france-geojson). SPEC §4.3."""

from __future__ import annotations

from pathlib import Path

from ..paths import RAW
from .common import download

URL = "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson"
LICENSE_URL = "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/LICENCE.md"
REPO = "https://github.com/gregoiredavid/france-geojson"
LICENCE = "Licence Ouverte / Etalab (france-geojson by Grégoire David; upstream IGN ADMIN EXPRESS / INSEE) — verify LICENCE.md"
DIR = RAW / "geojson"
PATH = DIR / "departements-version-simplifiee.geojson"
LICENCE_PATH = DIR / "LICENCE.md"


def fetch(force: bool = False) -> Path:
    download(URL, PATH, LICENCE, force=force)
    try:
        download(LICENSE_URL, LICENCE_PATH, "n/a", force=force)
    except Exception:
        download(LICENSE_URL.replace("LICENCE.md", "README.md"), LICENCE_PATH, "n/a", force=force)
    return PATH
