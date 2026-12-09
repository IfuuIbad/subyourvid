#!/bin/sh
set -e

mkdir -p \
    storage/app/videos \
    storage/app/models \
    storage/app/exports \
    storage/framework/sessions \
    storage/logs

# Persist a generated APP_KEY across restarts (storage/ is the mounted volume).
if [ -z "${APP_KEY:-}" ]; then
    if [ -f storage/app/.app_key ]; then
        APP_KEY="$(cat storage/app/.app_key)"
    else
        APP_KEY="$(./subyourvid key:generate --show)"
        printf '%s' "$APP_KEY" > storage/app/.app_key
    fi
    export APP_KEY
fi

./subyourvid migrate --force

if [ "$#" -gt 0 ]; then
    exec "$@"
fi
exec ./subyourvid
