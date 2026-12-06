"""Geography helpers: mainland filter, haversine, deterministic jitter (SPEC §2, §4.2)."""

from __future__ import annotations

import hashlib
import math

from .. import config

EARTH_KM = 6371.0088


def is_mainland(region_code: str | None, dept_code: str | None) -> bool:
    """Metropolitan France excluding Corsica and overseas. Rows without a region code are not mainland-assignable."""
    if not region_code:
        return False
    if region_code in config.OVERSEAS_REGIONS or region_code == config.CORSICA_REGION:
        return False
    if dept_code and (dept_code in config.CORSICA_DEPTS or dept_code.startswith("97") or dept_code.startswith("98")):
        return False
    return True


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = p2 - p1
    dl = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * EARTH_KM * math.asin(math.sqrt(a))


def jitter(key: str, lat: float, lon: float, max_km: float = config.JITTER_MAX_KM) -> tuple[float, float]:
    """Deterministic offset of ≤ max_km from (lat, lon), from a SHA-256 hash of `key` (the EIC code)."""
    h = hashlib.sha256(key.encode("utf-8")).digest()
    u1 = int.from_bytes(h[:8], "big") / 2**64
    u2 = int.from_bytes(h[8:16], "big") / 2**64
    r_km = max_km * 0.95 * math.sqrt(u1)  # area-uniform in a disc, 5% safety margin
    theta = 2 * math.pi * u2
    dlat = (r_km / EARTH_KM) * math.cos(theta)
    dlon = (r_km / EARTH_KM) * math.sin(theta) / math.cos(math.radians(lat))
    return lat + math.degrees(dlat), lon + math.degrees(dlon)
