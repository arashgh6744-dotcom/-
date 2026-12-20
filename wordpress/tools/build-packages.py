#!/usr/bin/env python3
"""Build every AROMIST WordPress deliverable.

Outputs (public/downloads):
  aromist-theme.zip               installable theme (Appearance → Themes → Upload)
  aromist-core.zip                installable plugin (Plugins → Upload)
  aromist-elementor-templates.zip all Elementor JSON templates
  aromist-source-code.zip         theme + plugin + templates + docs + tools + test bench
  aromist-product-images.zip      product photography named by SKU
  aromist-woocommerce-products.csv

Run from anywhere:
  python3 wordpress/tools/build-packages.py
"""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORDPRESS = ROOT / "wordpress"
THEME = WORDPRESS / "aromist-theme"
PLUGIN = WORDPRESS / "aromist-core"
ELEMENTOR = ROOT / "public" / "downloads" / "elementor"
DOCS = WORDPRESS / "docs"
TOOLS = WORDPRESS / "tools"
TEST_ENV = WORDPRESS / "test-env"
OUT = ROOT / "public" / "downloads"
STAGE = Path("/tmp/aromist-package-stage")

EXCLUDE_DIRS = {"__pycache__", ".git", "node_modules", ".DS_Store", "packages"}
EXCLUDE_FILES = {".DS_Store", "Thumbs.db"}


def iter_files(base: Path):
    for path in sorted(base.rglob("*")):
        if not path.is_file():
            continue
        if any(part in EXCLUDE_DIRS for part in path.relative_to(base).parts):
            continue
        if path.name in EXCLUDE_FILES:
            continue
        if path.suffix in {".pyc", ".log"}:
            continue
        yield path


def add_tree(zf: zipfile.ZipFile, base: Path, prefix: str):
    for path in iter_files(base):
        zf.write(path, f"{prefix}/{path.relative_to(base).as_posix()}")


def zip_dir(source: Path, archive: Path, folder_name: str):
    archive.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        add_tree(zf, source, folder_name)
    print(f"{archive.name:38s} {archive.stat().st_size / 1024 / 1024:6.2f} MB")


def reset_stage():
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True)


def build_theme():
    zip_dir(THEME, OUT / "aromist-theme.zip", "aromist")


def build_plugin():
    zip_dir(PLUGIN, OUT / "aromist-core.zip", "aromist-core")


def build_elementor():
    archive = OUT / "aromist-elementor-templates.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in sorted(ELEMENTOR.glob("*.json")):
            if path.name == "manifest.json":
                continue
            zf.write(path, f"aromist-elementor-templates/{path.name}")
    print(f"{archive.name:38s} {archive.stat().st_size / 1024 / 1024:6.2f} MB")


def build_source():
    reset_stage()
    source = STAGE / "aromist-source-code"
    source.mkdir(parents=True)

    shutil.copytree(THEME, source / "theme" / "aromist", ignore=shutil.ignore_patterns(*EXCLUDE_DIRS))
    shutil.copytree(PLUGIN, source / "plugin" / "aromist-core", ignore=shutil.ignore_patterns(*EXCLUDE_DIRS))

    (source / "elementor").mkdir()
    for path in sorted(ELEMENTOR.glob("*.json")):
        shutil.copy2(path, source / "elementor" / path.name)

    if DOCS.exists():
        shutil.copytree(DOCS, source / "docs")

    (source / "tools").mkdir()
    for name in ("build-elementor-templates.php", "attach-product-images.php", "build-packages.py"):
        path = TOOLS / name
        if path.exists():
            shutil.copy2(path, source / "tools" / name)

    if TEST_ENV.exists():
        shutil.copytree(
            TEST_ENV,
            source / "test-env",
            ignore=shutil.ignore_patterns("packages", "*.zip", "wphtml", "wpdb"),
        )

    (source / "product-data").mkdir()
    for name in ("aromist-woocommerce-products.csv", "aromist-product-images.zip"):
        path = OUT / name
        if path.exists():
            shutil.copy2(path, source / "product-data" / name)

    readme = ROOT / "wordpress" / "README-SOURCE.md"
    if readme.exists():
        shutil.copy2(readme, source / "README.md")

    archive = OUT / "aromist-source-code.zip"
    zip_dir(source, archive, "aromist-source-code")


def copy_to_test_bench():
    bench = TEST_ENV / "packages"
    bench.mkdir(exist_ok=True)
    for name in (
        "aromist-theme.zip",
        "aromist-core.zip",
        "aromist-woocommerce-products.csv",
        "aromist-product-images.zip",
    ):
        shutil.copy2(OUT / name, bench / name)

    bench_elementor = bench / "elementor"
    if bench_elementor.exists():
        shutil.rmtree(bench_elementor)
    bench_elementor.mkdir()
    for path in sorted(ELEMENTOR.glob("*.json")):
        shutil.copy2(path, bench_elementor / path.name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    build_theme()
    build_plugin()
    build_elementor()
    build_source()
    copy_to_test_bench()


if __name__ == "__main__":
    main()
