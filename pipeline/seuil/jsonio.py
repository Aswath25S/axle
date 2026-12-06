"""JSON helpers: dates from YAML seeds serialise as ISO strings."""

from __future__ import annotations

import json
import math
from datetime import date, datetime
from pathlib import Path
from typing import Any

import pandas as pd


def _clean(o: Any) -> Any:
    """Replace float NaN/inf with None so the output is strict JSON."""
    if isinstance(o, float):
        return o if math.isfinite(o) else None
    if isinstance(o, dict):
        return {k: _clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [_clean(v) for v in o]
    return o


def _default(o: Any) -> Any:
    if o is pd.NA or o is pd.NaT:
        return None
    if isinstance(o, (date, datetime)):
        return o.isoformat()
    if hasattr(o, "item"):  # numpy scalars
        v = o.item()
        return None if isinstance(v, float) and not math.isfinite(v) else v
    raise TypeError(f"Not JSON serialisable: {type(o).__name__}")


def dumps(obj: Any, indent: int | None = None, compact: bool = False) -> str:
    seps = (",", ":") if compact else None
    return json.dumps(_clean(obj), indent=indent, ensure_ascii=False, default=_default, separators=seps, allow_nan=False)


def write(path: Path, obj: Any, indent: int | None = None, compact: bool = False) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(dumps(obj, indent=indent, compact=compact), encoding="utf-8")
