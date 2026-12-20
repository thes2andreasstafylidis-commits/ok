#!/usr/bin/env bash
# Usage: ./preview.sh <video.mp4> <out.png> [step_seconds]
# Makes a contact sheet: one frame every <step> seconds, 7 per row, 240px wide.
set -euo pipefail
in=$1; out=$2; step=${3:-3}
ffmpeg -loglevel error -y -i "$in" -vf "fps=1/${step},scale=240:-1,tile=7x0:padding=6:color=black" -frames:v 1 "$out" 2>/dev/null || \
ffmpeg -loglevel error -y -i "$in" -vf "fps=1/${step},scale=240:-1,tile=7x3:padding=6:color=black" -frames:v 1 "$out"
