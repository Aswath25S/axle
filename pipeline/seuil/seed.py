"""Load hand-entered seed files from data/seed (SPEC §4.6)."""

from __future__ import annotations

from functools import lru_cache
from typing import Any

import yaml

from .paths import SEED


@lru_cache(maxsize=None)
def load(name: str) -> dict[str, Any]:
    with (SEED / f"{name}.yaml").open(encoding="utf-8") as f:
        return yaml.safe_load(f)


def rule() -> dict[str, Any]:
    return load("rule")


def assumptions() -> dict[str, Any]:
    return load("assumptions")


def sources() -> list[dict[str, Any]]:
    return load("sources")["sources"]
