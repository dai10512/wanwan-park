"""Exercise the hosting workflow without contacting AWS."""
import os
import runpy
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PackageContents(unittest.TestCase):
    def test_only_game_files_are_included(self):
        site_files = runpy.run_path(str(ROOT / "scripts/package-site.py"))["site_files"]
        with tempfile.TemporaryDirectory() as directory:
            public = Path(directory)
            assets = {"index.html", "park.css", "version.txt", "THREE-LICENSE.txt", "favicon.svg", "apple-touch-icon.png", "pool.mjs"}
            for name in assets | {".env", "private.key", "backup.zip", ".draft.mjs"}:
                (public / name).touch()
            self.assertEqual({path.name for path in site_files(public)}, assets)
            (public / "linked.mjs").symlink_to(public / "pool.mjs")
            with self.assertRaises(ValueError):
                site_files(public)


class PublicHosting(unittest.TestCase):
    def deploy(self, has_command=True, deploy_exit=0):
        with tempfile.TemporaryDirectory() as directory:
            work = Path(directory)
            aws = work / "aws"
            # The fake records each call and lists the folder handed to --prebuilt.
            aws.write_text("""#!/bin/sh
echo "$*" >> "$CALLS"
case "$2" in
  help) exit "$HELP_EXIT" ;;
  deploy) ls -A "$4" > "$STAGED"; echo 'Visit: https://example.invalid/'; exit "$DEPLOY_EXIT" ;;
esac
""")
            aws.chmod(0o755)
            calls, staged = work / "calls", work / "staged"
            env = dict(os.environ, PATH=directory + ":" + os.environ["PATH"], CALLS=str(calls),
                       STAGED=str(staged), HELP_EXIT="0" if has_command else "252",
                       DEPLOY_EXIT=str(deploy_exit))
            result = subprocess.run(["sh", "scripts/deploy-amplify.sh"], cwd=ROOT,
                                    env=env, capture_output=True, text=True)
            files = staged.read_text().split() if staged.exists() else []
            return result, calls.read_text().splitlines(), files

    def test_old_cli_is_refused_before_deploy(self):
        result, calls, _ = self.deploy(has_command=False)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Update AWS CLI", result.stderr)
        self.assertEqual(len(calls), 1)

    def test_publishes_only_vetted_files_to_production(self):
        result, calls, files = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("--app wanwan-park -e production --region ap-northeast-1", calls[-1])
        self.assertIn("https://example.invalid/", result.stdout)
        site_files = runpy.run_path(str(ROOT / "scripts/package-site.py"))["site_files"]
        self.assertEqual(sorted(files), sorted(path.name for path in site_files(ROOT / "public")))

    def test_failed_deploy_is_reported(self):
        result, _, _ = self.deploy(deploy_exit=1)
        self.assertNotEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
