"""Commune centres from geo.api.gouv.fr (SPEC §4.2), plus municipal arrondissements and the INSEE
COG commune-events file used as a fallback for merged communes."""

from __future__ import annotations

from pathlib import Path

from ..paths import RAW
from .common import download

LICENCE = "Licence Ouverte / Etalab 2.0 (geo.api.gouv.fr: Etalab / IGN / INSEE)"
GEO = "https://geo.api.gouv.fr/communes"
FIELDS = "code,nom,centre,codeDepartement,codeRegion"
DIR = RAW / "communes"
COMMUNES = DIR / "communes.json"
ARRONDISSEMENTS = DIR / "arrondissements.json"
# Deleted/merged communes ("communes déléguées / associées") with their centres.
ASSOCIEES = DIR / "communes_associees_deleguees.json"
# INSEE Code officiel géographique: commune events (fusions etc.) since 1943.
COG_MVT_URL = "https://www.insee.fr/fr/statistiques/fichier/8740222/v_mvt_commune_2026.csv"
COG_MVT = DIR / "v_mvt_commune_2026.csv"
# Postcodes per commune (for RGE postcode → department).
POSTCODES = DIR / "communes_codes_postaux.json"


def fetch(force: bool = False) -> Path:
    download(GEO, COMMUNES, LICENCE, params={"fields": FIELDS, "format": "json", "geometry": "centre"}, force=force)
    download(GEO, ARRONDISSEMENTS, LICENCE, params={"fields": FIELDS, "format": "json", "geometry": "centre", "type": "arrondissement-municipal"}, force=force)
    download("https://geo.api.gouv.fr/communes_associees_deleguees", ASSOCIEES, LICENCE,
             params={"fields": "code,nom,centre,chefLieu,codeDepartement,type", "format": "json", "geometry": "centre"}, force=force)
    download(GEO, POSTCODES, LICENCE, params={"fields": "code,codesPostaux,codeDepartement", "format": "json"}, force=force)
    try:
        download(COG_MVT_URL, COG_MVT, "Licence Ouverte / Etalab 2.0 (INSEE COG)", force=force)
    except Exception as exc:  # optional fallback; logged, not fatal
        import logging

        logging.getLogger("seuil.fetch").warning("COG events file unavailable (%s); merged-commune fallback limited", exc)
    return COMMUNES
