"""Package the game's static files for an Amplify deployment ZIP.

The CDN may keep serving an older copy of a file after a deploy. If index.html is
new but walk.mjs is old, the page breaks. So the modules and the stylesheet go in
a folder named after a hash of their contents (v/<hash>/), and index.html points
there: every version gets fresh URLs, and one page never mixes two versions.
"""
import argparse
import hashlib
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
# Served at the root under their own names; everything else is versioned.
ROOT_FILES = ("index.html", "version.txt", "THREE-LICENSE.txt", "favicon.svg", "apple-touch-icon.png", "app.webmanifest")
# The references in index.html that move into the versioned folder.
ENTRY_REFS = ("./park.css", "./pool.mjs", "./menu.mjs", "./live.mjs")


def site_files(public):
    # This game serves JS modules plus seven named static resources.
    resources = [*ROOT_FILES, "park.css"]
    files = {public / name for name in resources}
    files.update(path for path in public.glob("*.mjs") if not path.name.startswith("."))
    for path in files:
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing or linked game resource: {path.name}")
    return sorted(files)


def layout(public):
    """Return {path in the ZIP: bytes} with modules and CSS under v/<hash>/."""
    files = site_files(public)
    versioned = [f for f in files if f.name not in ROOT_FILES]
    digest = hashlib.sha256()
    for file in versioned:
        digest.update(file.name.encode() + b"\0" + file.read_bytes() + b"\0")
    folder = f"v/{digest.hexdigest()[:12]}"
    out = {f"{folder}/{f.name}": f.read_bytes() for f in versioned}
    html = (public / "index.html").read_text(encoding="utf-8")
    for ref in ENTRY_REFS:
        if html.count(f"'{ref}'") + html.count(f'"{ref}"') != 1:
            raise ValueError(f"index.html should reference {ref} exactly once")
        new = f"./{folder}/{ref[2:]}"
        html = html.replace(f"'{ref}'", f"'{new}'").replace(f'"{ref}"', f'"{new}"')
    for name in ROOT_FILES:
        out[name] = (public / name).read_bytes()
    out["index.html"] = html.encode("utf-8")
    return folder, out


def package(destination):
    if destination.resolve().is_relative_to(PUBLIC):
        raise ValueError("Choose an output path outside public/")
    folder, files = layout(PUBLIC)
    destination.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=destination.parent, delete=False) as temp:
        staged = Path(temp.name)
    try:
        with ZipFile(staged, "w", ZIP_DEFLATED) as archive:
            for name in sorted(files):
                archive.writestr(name, files[name])
        with ZipFile(staged) as archive:
            for required in ("index.html", "version.txt", "THREE-LICENSE.txt", f"{folder}/pool.mjs"):
                archive.getinfo(required)
            if archive.testzip():
                raise ValueError("Invalid ZIP")
        staged.replace(destination)
    finally:
        staged.unlink(missing_ok=True)
    print(f"{destination} ({len(files)} files in {folder}/, {destination.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=ROOT / "tmp" / "wanwan-park.zip")
    package(parser.parse_args().output)
