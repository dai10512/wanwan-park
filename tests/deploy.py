"""Exercise the family hosting workflow without contacting AWS."""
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


class FamilyHosting(unittest.TestCase):
    def deploy(self, protected, response, job="SUCCEED", module_response=None):
        with tempfile.TemporaryDirectory() as directory:
            work = Path(directory)
            aws = work / "aws"
            aws.write_text("""#!/bin/sh
echo "$2" >> "$CALLS"
case "$2" in
  list-apps) echo example ;;
  get-branch) echo "$PROTECTED" ;;
  get-app)
    case "$*" in
      *defaultDomain*) echo example.invalid ;;
      *) echo False ;;
    esac ;;
  create-deployment) echo '123 https://example.invalid/upload' ;;
  get-job) echo "$JOB" ;;
esac
""")
            curl = work / "curl"
            curl.write_text("""#!/bin/sh
echo curl >> "$CALLS"
case "$*" in
  *example.invalid/pool.mjs) echo "$MODULE_RESPONSE" ;;
  *) echo "$RESPONSE" ;;
esac
""")
            for command in (aws, curl):
                command.chmod(0o755)
            calls = work / "calls"
            env = dict(os.environ, PATH=directory + ":" + os.environ["PATH"],
                       PROTECTED=protected, RESPONSE=response, JOB=job,
                       MODULE_RESPONSE=module_response or response, CALLS=str(calls))
            result = subprocess.run(["sh", "scripts/deploy-amplify.sh"], cwd=ROOT,
                                    env=env, capture_output=True, text=True)
            return result, calls.read_text().splitlines()

    def test_protection_required_before_upload(self):
        result, calls = self.deploy("False", "200")
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("create-deployment", calls)
        self.assertNotIn("curl", calls)

    def test_anonymous_access_rejected(self):
        result, calls = self.deploy("True", "401")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("get-job", calls)
        self.assertIn("https://main.example.invalid", result.stdout)

    def test_public_response_is_failure(self):
        result, _ = self.deploy("True", "200")
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("https://main.example.invalid", result.stdout)

    def test_game_module_also_requires_password(self):
        result, _ = self.deploy("True", "401", module_response="200")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("/pool.mjs", result.stderr)

    def test_failed_job_is_reported(self):
        result, calls = self.deploy("True", "401", job="FAILED")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("FAILED", result.stderr)
        self.assertEqual(calls.count("curl"), 1)


if __name__ == "__main__":
    unittest.main()
