"""Register column mapping and pipeline constants. Column names confirmed on day one (docs/DAY_ONE_CHECKS.md)."""

from __future__ import annotations

from datetime import date

# Register CSV (ODRÉ export, use_labels=true, ';'-delimited). Our name → register column.
REGISTER_COLUMNS: dict[str, str] = {
    "name": "nomInstallation",
    "eic": "codeEICResourceObject",
    "iris": "codeIRIS",
    "insee": "codeINSEECommune",
    "commune": "commune",
    "dept": "codeDepartement",
    "dept_name": "departement",
    "region_code": "codeRegion",
    "region": "region",
    "insee_implantation": "codeINSEECommuneImplantation",
    "date_connection": "dateRaccordement",
    "date_disconnection": "dateDeraccordement",
    "date_commissioning": "dateMiseEnService",  # dd/mm/yyyy
    "voltage": "tensionRaccordement",
    "filiere": "filiere",
    "technology": "technologie",
    "kw": "puisMaxInstallee",  # kW (glossary: "Puissance active maximum installée, exprimée en kW"); AC for PV
    "kw_connection": "puisMaxRac",  # kW, connection capacity
    "n_installations": "nbInstallations",
    "regime": "regime",
    "grid_operator": "gestionnaire",
}

AGGREGATE_NAME = "Agrégation des installations de moins de 36KW"
CONFIDENTIAL_NAME = "Confidentiel"

FILIERE_SOLAR = "Solaire"
FILIERE_WIND = "Eolien"
# Excluded inside the solar/wind filières: concentrated solar (no PV model) and offshore wind.
EXCLUDED_TECH = {"Thermodynamique", "En mer posé", "En mer flottant"}
REGIME_EXCLUDED = {"En retrait provisoire"}

# Mainland = metropolitan departments excluding Corsica (2A, 2B) and all overseas (SPEC §2).
OVERSEAS_REGIONS = {"01", "02", "03", "04", "05", "06"}
CORSICA_REGION = "94"
CORSICA_DEPTS = {"2A", "2B", "20"}

SNAPSHOT_DATE = date(2026, 12, 5)  # build day
REGISTER_AS_OF = date(2026, 9, 30)

JITTER_MAX_KM = 1.5
