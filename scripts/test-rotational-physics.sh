#!/bin/sh
set -eu

out_dir="$(mktemp -d /tmp/fynou-physics.XXXXXX)"
trap 'rm -rf "$out_dir"' EXIT

./node_modules/.bin/tsc \
  --module commonjs \
  --target es2020 \
  --strict \
  --skipLibCheck \
  --esModuleInterop \
  --types node \
  --outDir "$out_dir" \
  src/lib/rotationalPhysics.ts \
  tests/rotationalPhysics.test.ts

node --test "$out_dir/tests/rotationalPhysics.test.js"
