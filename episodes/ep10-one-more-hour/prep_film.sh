#!/bin/bash
# EP.10 film clips: clean picture from S0_film.mp4 (silent) + sound from the OBS
# recording, which has the YouTube UI/captions in frame. OBS runs 1.92s later
# (measured by matching frames across the whole film; no drift).
# Outputs in media_drop/: S0_film_sound.mp4 (whole film), S1_opening.mp4, S2_beethoven.mp4
set -euo pipefail
cd "$(dirname "$0")/media_drop"
OFFSET=1.92
ffmpeg -nostdin -v error -y -i S0_film.mp4 -ss $OFFSET -i S0_film_obs_audio.mov \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest S0_film_sound.mp4
clip() { # out start duration (S0_film.mp4 seconds, on shot cuts)
  ffmpeg -nostdin -v error -y -ss "$2" -i S0_film.mp4 -ss "$(echo "$2 + $OFFSET" | bc)" -i S0_film_obs_audio.mov \
    -map 0:v -map 1:a -t "$3" -r 30 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p \
    -af "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.1,afade=t=out:st=$(echo "$3 - 0.35" | bc):d=0.35" \
    -ar 48000 -c:a aac -b:a 256k "$1"
}
clip S1_opening.mp4 3.5 10.1    # after the player controls fade; ends before the Beethoven title
clip S2_beethoven.mp4 53.7 10   # standing ovation, through "200 years later, still on their feet"
