"""Package the game's static files at the root of an Amplify deployment ZIP."""
import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def package(destination):
    if destination.resolve().is_relative_to(PUBLIC):
        raise ValueError("Choose an output path outside public/")
    files = sorted(p for p in PUBLIC.rglob("*")
                   if p.is_file() and not any(part.startswith(".") for part in p.relative_to(PUBLIC).parts))
    for file in files:
        if not file.resolve().is_relative_to(PUBLIC):
            raise ValueError(f"External file in public/: {file.name}")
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
