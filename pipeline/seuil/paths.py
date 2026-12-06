"""Filesystem locations. The repo root stands in for `seuil/` in SPEC §3 (see DECISIONS D-001)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
SEED = DATA / "seed"
RAW = DATA / "raw"
INTERIM = DATA / "interim"
SITE = ROOT / "site"
PUBLIC_DATA = SITE / "public" / "data"
FIXTURES = SITE / "src" / "lib" / "__fixtures__"


def ensure_dirs() -> None:
    for p in (RAW, INTERIM, PUBLIC_DATA, FIXTURES):
        p.mkdir(parents=True, exist_ok=True)
