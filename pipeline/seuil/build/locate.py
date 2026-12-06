"""Commune-centre lookup with fallbacks for merged communes (SPEC §4.2). Locations are approximate."""

from __future__ import annotations

import csv
import json
from dataclasses import dataclass

from ..fetch import communes as C


@dataclass(frozen=True)
class Place:
    lat: float
    lon: float
    method: str  # current | arrondissement | former_commune | merged_into | implantation


class CommuneLocator:
    def __init__(self) -> None:
        self.current: dict[str, tuple[float, float]] = {}
        for path in (C.COMMUNES, C.ARRONDISSEMENTS):
            for c in json.loads(path.read_text()):
                if c.get("centre"):
                    lon, lat = c["centre"]["coordinates"]
                    self.current[c["code"]] = (lat, lon)
        self.arr_codes = {c["code"] for c in json.loads(C.ARRONDISSEMENTS.read_text())}
        self.former: dict[str, tuple[float, float]] = {}
        for c in json.loads(C.ASSOCIEES.read_text()):
            if c.get("centre"):
                lon, lat = c["centre"]["coordinates"]
                self.former.setdefault(c["code"], (lat, lon))
        # INSEE COG events: old code → newest successor commune code.
        self.successor: dict[str, tuple[str, str]] = {}
        if C.COG_MVT.exists():
            with C.COG_MVT.open(encoding="utf-8") as f:
                for r in csv.DictReader(f):
                    av, ap = r["COM_AV"], r["COM_AP"]
                    if av and ap and av != ap and r["TYPECOM_AP"] == "COM":
                        prev = self.successor.get(av)
                        if prev is None or r["DATE_EFF"] > prev[1]:
                            self.successor[av] = (ap, r["DATE_EFF"])

    def _chain(self, code: str) -> str | None:
        seen = set()
        while code in self.successor and code not in seen:
            seen.add(code)
            code = self.successor[code][0]
            if code in self.current:
                return code
        return None

    def locate(self, insee: str | None, insee_implantation: str | None = None) -> Place | None:
        for code, is_impl in ((insee, False), (insee_implantation, True)):
            if not code:
                continue
            if code in self.current:
                method = "arrondissement" if code in self.arr_codes else "current"
                lat, lon = self.current[code]
                return Place(lat, lon, "implantation" if is_impl else method)
            if code in self.former:
                lat, lon = self.former[code]
                return Place(lat, lon, "implantation" if is_impl else "former_commune")
            succ = self._chain(code)
            if succ:
                lat, lon = self.current[succ]
                return Place(lat, lon, "implantation" if is_impl else "merged_into")
        return None
