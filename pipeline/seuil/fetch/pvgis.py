"""PVGIS 5.3 hourly PV output per kWp (SPEC §4.4). One call per mainland department; ≤ 1 request/s."""

from __future__ import annotations

import gzip
import json
import logging
import time
from pathlib import Path
from typing import Any

import httpx
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential

from ..paths import RAW
from .common import USER_AGENT, _retryable, sha256_file, sidecar_path, write_sidecar

log = logging.getLogger("seuil.fetch.pvgis")

URL = "https://re.jrc.ec.europa.eu/api/v5_3/seriescalc"
LICENCE = "PVGIS © European Union, 2001–2026, JRC (reuse authorised with acknowledgement)"
DIR = RAW / "pvgis"
PARAMS: dict[str, Any] = {
    "pvcalculation": 1,
    "peakpower": 1,
    "loss": 14,
    "angle": 30,
    "aspect": 0,
    "startyear": 2019,
    "endyear": 2023,
    "raddatabase": "PVGIS-SARAH3",
    "outputformat": "json",
}
MIN_INTERVAL_S = 1.05
_last_call = 0.0


def path_for(dept: str) -> Path:
    return DIR / f"pvgis_{dept}.json.gz"


@retry(retry=retry_if_exception(_retryable), stop=stop_after_attempt(8), wait=wait_exponential(multiplier=2, max=90), reraise=True)
def _call(lat: float, lon: float) -> bytes:
    global _last_call
    wait = MIN_INTERVAL_S - (time.monotonic() - _last_call)
    if wait > 0:
        time.sleep(wait)
    _last_call = time.monotonic()
    with httpx.Client(timeout=180, headers={"User-Agent": USER_AGENT}) as client:
        r = client.get(URL, params={**PARAMS, "lat": round(lat, 4), "lon": round(lon, 4)})
        r.raise_for_status()
        return r.content


def fetch_dept(dept: str, lat: float, lon: float, force: bool = False) -> Path:
    p = path_for(dept)
    DIR.mkdir(parents=True, exist_ok=True)
    if p.exists() and sidecar_path(p).exists() and not force:
        meta = json.loads(sidecar_path(p).read_text())
        if abs(meta.get("lat", 0) - round(lat, 4)) < 1e-6 and abs(meta.get("lon", 0) - round(lon, 4)) < 1e-6:
            return p
        log.info("dept %s: coordinates changed, refetching", dept)
    body = _call(lat, lon)
    json.loads(body)  # validate before caching
    tmp = p.with_name(p.name + ".part")
    with gzip.open(tmp, "wb") as f:
        f.write(body)
    tmp.replace(p)
    url = str(httpx.URL(URL, params={**PARAMS, "lat": round(lat, 4), "lon": round(lon, 4)}))
    write_sidecar(p, url, LICENCE, {"dept": dept, "lat": round(lat, 4), "lon": round(lon, 4), "sha256_note": "sha256 of the gzip file"})
    return p


def load(dept: str) -> dict[str, Any]:
    with gzip.open(path_for(dept), "rb") as f:
        return json.loads(f.read())


__all__ = ["fetch_dept", "load", "path_for", "PARAMS", "URL", "sha256_file"]
