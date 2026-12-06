"""`seuil` CLI (SPEC §5). Every step is cached and resumable."""

from __future__ import annotations

import logging

import typer

from .paths import ensure_dirs

app = typer.Typer(help="Seuil pipeline: French 1 MW rule — sites, profiles, scores, routes.", no_args_is_help=True)
fetch_app = typer.Typer(help="Download raw sources into data/raw (cached, with .meta.json sidecars).")
build_app = typer.Typer(help="Build intermediate tables into data/interim.")
app.add_typer(fetch_app, name="fetch")
app.add_typer(build_app, name="build")


@app.callback()
def _setup(verbose: bool = typer.Option(False, "--verbose", "-v")) -> None:
    logging.basicConfig(level=logging.DEBUG if verbose else logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    logging.getLogger("httpx").setLevel(logging.WARNING)
    ensure_dirs()


@fetch_app.command("all")
def fetch_all(force: bool = typer.Option(False, help="Re-download even if cached.")) -> None:
    """Register, communes, geojson, RGE and the SDES national check (PVGIS is fetched in `build profiles`)."""
    from .fetch import communes, geojson, national, register, rge

    for mod in (register, communes, geojson, rge, national):
        typer.echo(f"fetch {mod.__name__.rsplit('.', 1)[-1]} → {mod.fetch(force=force)}")


@build_app.command("sites")
def build_sites() -> None:
    from .build import sites

    sites.run()


@build_app.command("aggregates")
def build_aggregates() -> None:
    from .build import aggregates

    aggregates.run()


@build_app.command("profiles")
def build_profiles() -> None:
    from .build import profiles

    profiles.run()


@build_app.command("scores")
def build_scores() -> None:
    from .build import scoring

    scoring.run()


@build_app.command("routes")
def build_routes() -> None:
    from .build import routes

    routes.run()


@build_app.command("departments")
def build_departments() -> None:
    from .build import departments

    departments.run()


@app.command("validate")
def validate() -> None:
    from .build import validate as v

    v.run()


@app.command("export")
def export() -> None:
    from .export import write

    write.run()


@app.command("all")
def run_all() -> None:
    """Everything, in order."""
    fetch_all(force=False)
    for step in (build_sites, build_aggregates, build_profiles, build_scores, build_routes, build_departments, validate, export):
        step()


if __name__ == "__main__":
    app()
