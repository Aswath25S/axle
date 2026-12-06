"""Cached downloads with retries. Every raw file gets a `.meta.json` sidecar (url, retrieved_at, sha256, licence)."""

from __future__ import annotations

import hashlib
import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential

log = logging.getLogger("seuil.fetch")

USER_AGENT = "seuil-open-data-pipeline/0.1 (one-off research snapshot)"
RETRY_STATUS = {429, 500, 502, 503, 504, 529}


def _retryable(exc: BaseException) -> bool:
    if isinstance(exc, httpx.HTTPStatusError):
        return exc.response.status_code in RETRY_STATUS
    return isinstance(exc, (httpx.TransportError, httpx.TimeoutException))


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sidecar_path(path: Path) -> Path:
    return path.with_name(path.name + ".meta.json")


def read_sidecar(path: Path) -> dict[str, Any] | None:
    sp = sidecar_path(path)
    return json.loads(sp.read_text()) if sp.exists() else None


def write_sidecar(path: Path, url: str, licence: str, extra: dict[str, Any] | None = None) -> dict[str, Any]:
    meta = {
        "url": url,
        "retrieved_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sha256": sha256_file(path),
        "bytes": path.stat().st_size,
        "licence": licence,
        **(extra or {}),
    }
    sidecar_path(path).write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    return meta


@retry(retry=retry_if_exception(_retryable), stop=stop_after_attempt(6), wait=wait_exponential(multiplier=2, max=60), reraise=True)
def _stream_to(url: str, dest: Path, params: dict[str, Any] | None, timeout: float) -> None:
    tmp = dest.with_name(dest.name + ".part")
    with httpx.Client(follow_redirects=True, timeout=timeout, headers={"User-Agent": USER_AGENT}) as client:
        with client.stream("GET", url, params=params) as r:
            r.raise_for_status()
            with tmp.open("wb") as f:
                for chunk in r.iter_bytes(1 << 16):
                    f.write(chunk)
    tmp.replace(dest)


def download(
    url: str,
    dest: Path,
    licence: str,
    *,
    params: dict[str, Any] | None = None,
    force: bool = False,
    timeout: float = 300.0,
    extra: dict[str, Any] | None = None,
) -> Path:
    """Download `url` to `dest` unless it is already cached (file + sidecar present)."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and sidecar_path(dest).exists() and not force:
        log.info("cached: %s", dest.name)
        return dest
    log.info("downloading %s → %s", url, dest)
    _stream_to(url, dest, params, timeout)
    full_url = str(httpx.URL(url, params=params)) if params else url
    write_sidecar(dest, full_url, licence, extra)
    return dest


@retry(retry=retry_if_exception(_retryable), stop=stop_after_attempt(6), wait=wait_exponential(multiplier=2, max=60), reraise=True)
def get_json(url: str, params: dict[str, Any] | None = None, timeout: float = 120.0) -> Any:
    with httpx.Client(follow_redirects=True, timeout=timeout, headers={"User-Agent": USER_AGENT}) as client:
        r = client.get(url, params=params)
        r.raise_for_status()
        return r.json()
