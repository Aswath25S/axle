"""SDES quarterly PV dashboard (national check, SPEC §4.6 national_checks.yaml)."""

from __future__ import annotations

from pathlib import Path

from ..paths import RAW
from .common import download

PAGE = "https://www.statistiques.developpement-durable.gouv.fr/tableau-de-bord-solaire-photovoltaique-troisieme-trimestre-2026"
XLSX_URL = "https://www.statistiques.developpement-durable.gouv.fr/media/9909/download?inline"
DIR = RAW / "sdes"
PATH = DIR / "sdes_pv_dep_reg_2026T3.xlsx"
LICENCE = "Licence Ouverte / Etalab 2.0 (SDES)"


def fetch(force: bool = False) -> Path:
    return download(XLSX_URL, PATH, LICENCE, force=force)
