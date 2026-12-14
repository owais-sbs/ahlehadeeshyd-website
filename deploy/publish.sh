#!/usr/bin/env bash
set -euo pipefail

release=${1:?Path to the website build is required}
bucket=${WEBSITE_BUCKET:?Website bucket is required}
distribution=${WEBSITE_DISTRIBUTION:?Website distribution is required}
region=${AWS_REGION:?AWS Region is required}

test -s "$release/index.html"
test -d "$release/assets"

aws s3 cp "$release/assets/" "s3://$bucket/assets/" --recursive \
  --cache-control 'public, max-age=31536000, immutable' --region "$region" --only-show-errors
aws s3 cp "$release/" "s3://$bucket/" --recursive --exclude 'assets/*' --exclude 'index.html' \
  --cache-control 'public, max-age=300' --region "$region" --only-show-errors
aws s3 cp "$release/index.html" "s3://$bucket/index.html" \
  --content-type 'text/html; charset=utf-8' --cache-control 'no-cache' --region "$region" --only-show-errors

invalidation_id=$(aws cloudfront create-invalidation --distribution-id "$distribution" \
  --paths '/*' --query 'Invalidation.Id' --output text)
aws cloudfront wait invalidation-completed --distribution-id "$distribution" --id "$invalidation_id"
