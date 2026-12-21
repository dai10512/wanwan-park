"""Package the game's static files at the root of an Amplify deployment ZIP."""
import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def site_files(public):
    # This game serves JS modules plus six named static resources.
    resources = ["index.html", "park.css", "version.txt", "THREE-LICENSE.txt", "favicon.svg", "apple-touch-icon.png"]
    files = {public / name for name in resources}
    files.update(path for path in public.glob("*.mjs") if not path.name.startswith("."))
    for path in files:
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing or linked game resource: {path.name}")
    return sorted(files)


def package(destination):
    if destination.resolve().is_relative_to(PUBLIC):
        raise ValueError("Choose an output path outside public/")
    files = site_files(PUBLIC)
    destination.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=destination.parent, delete=False) as temp:
        staged = Path(temp.name)
    try:
        with ZipFile(staged, "w", ZIP_DEFLATED) as archive:
            for file in files:
                archive.write(file, file.relative_to(PUBLIC))
        with ZipFile(staged) as archive:
            for required in ("index.html", "version.txt", "THREE-LICENSE.txt", "pool.mjs"):
                archive.getinfo(required)
            if archive.testzip():
                raise ValueError("Invalid ZIP")
        staged.replace(destination)
    finally:
        staged.unlink(missing_ok=True)
    print(f"{destination} ({len(files)} files, {destination.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=ROOT / "tmp" / "wanwan-park.zip")
    package(parser.parse_args().output)
