#!/bin/sh
# Publish public/ to AWS Amplify Hosting as a manual deploy (no Git connection).
# The first run creates the app and the branch; later runs only upload a new version.
# Usage: AWS_PROFILE=<profile> scripts/deploy-amplify.sh
set -eu
APP_NAME=${APP_NAME:-wanwan-park}
BRANCH=${BRANCH:-main}
REGION=${AWS_REGION:-ap-northeast-1}

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
(cd "$root/public" && zip -qr "$work/site.zip" . -x '.*')

app=$(aws amplify list-apps --region "$REGION" --query "apps[?name=='$APP_NAME'].appId | [0]" --output text)
if [ -z "$app" ] || [ "$app" = None ]; then
  app=$(aws amplify create-app --region "$REGION" --name "$APP_NAME" --platform WEB --query app.appId --output text)
  echo "created app $app"
fi
if ! aws amplify get-branch --region "$REGION" --app-id "$app" --branch-name "$BRANCH" >/dev/null 2>&1; then
  aws amplify create-branch --region "$REGION" --app-id "$app" --branch-name "$BRANCH" >/dev/null
  echo "created branch $BRANCH"
fi

# create-deployment hands back a job id and a one-time upload URL for the zip.
set -- $(aws amplify create-deployment --region "$REGION" --app-id "$app" --branch-name "$BRANCH" \
  --query '[jobId, zipUploadUrl]' --output text)
curl -fsS -X PUT -H 'Content-Type: application/zip' --data-binary "@$work/site.zip" "$2"
aws amplify start-deployment --region "$REGION" --app-id "$app" --branch-name "$BRANCH" --job-id "$1" >/dev/null
echo "deploying job $1"
echo "https://$BRANCH.$app.amplifyapp.com"
