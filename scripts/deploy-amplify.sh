#!/bin/sh
# Publish the game with AWS Amplify (aws amplifygen3). The site is public: no sign-in.
# The first run creates the app; later runs only publish a new version.
# Only the files package-site.py vets are staged, so nothing else in public/ is published.
# Usage: AWS_PROFILE=<profile> scripts/deploy-amplify.sh
set -efu
APP_NAME=${APP_NAME:-wanwan-park}
ENVIRONMENT=${ENVIRONMENT:-production}
REGION=${AWS_REGION:-ap-northeast-1}

if ! aws amplifygen3 help >/dev/null 2>&1; then
  echo "This AWS CLI has no 'amplifygen3' command. Update AWS CLI v2 to the latest version." >&2
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/wanwan-park.XXXXXX")
trap 'rm -rf "$work"' EXIT
python3 "$root/scripts/package-site.py" "$work/site.zip"
unzip -q "$work/site.zip" -d "$work/site"

# deploy waits for the result, prints the URL (Visit:) and exits non-zero on failure.
cd "$root"
aws amplifygen3 deploy --prebuilt "$work/site" --app "$APP_NAME" -e "$ENVIRONMENT" --region "$REGION"
