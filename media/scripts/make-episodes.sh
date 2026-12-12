#!/usr/bin/env bash
# make-episodes.sh - (re)build the Shortsdrama local test video library.
#
# Sources: Blender Foundation open movies (CC BY) from https://download.blender.org/
# Output : series/<slug>/ep-NNN/{video.mp4, thumb.jpg, hls/{master.m3u8,stream_0,stream_1}},
#          series/<slug>/cover.jpg, manifest.json, CREDITS.md
#
# Usage:
#   bash scripts/make-episodes.sh              # download missing sources, build everything
#   JOBS=4 bash scripts/make-episodes.sh       # parallel episode encodes (default 4)
#   SRC_DIR=/path/to/sources bash scripts/make-episodes.sh
#   SKIP_DOWNLOAD=1 bash scripts/make-episodes.sh   # fail instead of downloading
#
# Requirements: bash, curl, ffmpeg + ffprobe (with libx264), python3.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DIR="${SRC_DIR:-$ROOT/../shortsdrama-media-src}"
JOBS="${JOBS:-4}"
TARGET_EP="${TARGET_EP:-75}"     # target episode length in seconds (episodes end up 60-90 s)
VBIT="${VBIT:-1700k}"            # MP4 video bitrate (~1.5-2 Mbps total incl. audio)
ABIT="${ABIT:-96k}"
LO_VBIT="${LO_VBIT:-500k}"       # HLS 360x640 rendition video bitrate
LO_ABIT="${LO_ABIT:-64k}"

command -v ffmpeg >/dev/null || { echo "ffmpeg missing. Install it: sudo apt-get install -y ffmpeg"; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe missing. Install it: sudo apt-get install -y ffmpeg"; exit 1; }
command -v python3 >/dev/null || { echo "python3 missing"; exit 1; }
mkdir -p "$SRC_DIR"

# slug | title | year | local filename | download URL (relative to https://download.blender.org/) | file inside zip (or -)
SERIES=(
  "big-buck-bunny|Big Buck Bunny|2008|bbb_sunflower_1080p_30fps_normal.mp4|demo/movies/BBB/bbb_sunflower_1080p_30fps_normal.mp4.zip|bbb_sunflower_1080p_30fps_normal.mp4"
  "elephants-dream|Elephants Dream|2006|elephantsdream-1024-h264-st-aac.mov|ED/elephantsdream-1024-h264-st-aac.mov|-"
  "sintel|Sintel|2010|Sintel.2010.720p.mkv|durian/movies/Sintel.2010.720p.mkv.zip|Sintel.2010.720p.mkv"
  "tears-of-steel|Tears of Steel|2012|tears_of_steel_720p.mov|demo/movies/ToS/tears_of_steel_720p.mov|-"
)

fetch_sources() {
  for row in "${SERIES[@]}"; do
    IFS='|' read -r slug title year file url inner <<<"$row"
    if [[ -s "$SRC_DIR/$file" ]]; then echo "source ok: $file"; continue; fi
    if [[ "${SKIP_DOWNLOAD:-0}" == "1" ]]; then echo "missing source $SRC_DIR/$file"; exit 1; fi
    echo "downloading https://download.blender.org/$url"
    local dl="$SRC_DIR/$(basename "$url")"
    curl -fSL --retry 3 -o "$dl.part" "https://download.blender.org/$url"
    mv "$dl.part" "$dl"
    if [[ "$inner" != "-" ]]; then
      python3 - "$dl" "$SRC_DIR" "$inner" <<'PY'
import sys, zipfile, os, shutil
z, dst, inner = sys.argv[1:]
with zipfile.ZipFile(z) as zf:
    names = [n for n in zf.namelist() if os.path.basename(n) == inner]
    if not names: sys.exit(f"{inner} not found in {z}")
    with zf.open(names[0]) as src, open(os.path.join(dst, inner + ".part"), "wb") as out:
        shutil.copyfileobj(src, out)
os.replace(os.path.join(dst, inner + ".part"), os.path.join(dst, inner))
PY
      rm -f "$dl"
    fi
  done
}

# Encode one episode: args slug src start duration epname
encode_episode() {
  local slug="$1" src="$2" start="$3" dur="$4" ep="$5"
  local out="$ROOT/series/$slug/$ep"
  mkdir -p "$out/hls"
  # Vertical 9:16 center crop -> 720x1280, H.264 + AAC, keyframe every 4 s (for clean HLS segments), +faststart
  ffmpeg -hide_banner -loglevel error -y -ss "$start" -t "$dur" -i "$src" \
    -map 0:v:0 -map 0:a:0 -sn -dn -map_chapters -1 \
    -vf "crop=trunc(ih*9/16/2)*2:ih,scale=720:1280:flags=lanczos,setsar=1,format=yuv420p" \
    -c:v libx264 -preset medium -profile:v high -level 3.1 \
    -b:v "$VBIT" -maxrate 2200k -bufsize 3400k \
    -force_key_frames "expr:gte(t,n_forced*4)" -sc_threshold 0 \
    -c:a aac -b:a "$ABIT" -ac 2 -ar 48000 \
    -metadata title="$slug $ep" -movflags +faststart "$out/video.mp4"
  # HLS: stream_0 = 720x1280 (video stream-copied from video.mp4), stream_1 = 360x640 (re-encoded)
  ( cd "$out/hls" && rm -rf stream_0 stream_1 master.m3u8 && \
    ffmpeg -hide_banner -loglevel error -y -i ../video.mp4 \
      -filter_complex "[0:v:0]scale=360:640:flags=lanczos,format=yuv420p[v1]" \
      -map 0:v:0 -map 0:a:0 -c:v:0 copy -bsf:v:0 h264_mp4toannexb \
      -map "[v1]" -map 0:a:0 -c:v:1 libx264 -preset medium -profile:v:1 main -level:v:1 3.0 \
      -b:v:1 "$LO_VBIT" -maxrate:v:1 650k -bufsize:v:1 1000k \
      -force_key_frames "expr:gte(t,n_forced*4)" -sc_threshold 0 \
      -c:a:0 copy -c:a:1 aac -b:a:1 "$LO_ABIT" -ac 2 \
      -f hls -hls_time 4 -hls_playlist_type vod -hls_flags independent_segments \
      -hls_segment_type mpegts -hls_segment_filename "stream_%v/seg_%03d.ts" \
      -master_pl_name master.m3u8 -var_stream_map "v:0,a:0 v:1,a:1" "stream_%v/index.m3u8" )
  # Episode thumbnail: frame at 1/3 of the episode, vertical 360x640
  local t; t=$(python3 -c "print(round($dur/3,2))")
  ffmpeg -hide_banner -loglevel error -y -ss "$t" -i "$out/video.mp4" -frames:v 1 \
    -vf "scale=360:640" -q:v 3 "$out/thumb.jpg"
  echo "done $slug/$ep"
}
export -f encode_episode
export ROOT VBIT ABIT LO_VBIT LO_ABIT

fetch_sources

rm -rf "$ROOT/series"
mkdir -p "$ROOT/series"
PLAN="$ROOT/.plan.tsv"; : > "$PLAN"
META="$ROOT/.series.tsv"; : > "$META"

for row in "${SERIES[@]}"; do
  IFS='|' read -r slug title year file url inner <<<"$row"
  src="$SRC_DIR/$file"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  # Choose episode count so each episode is between 60 and 90 s, close to TARGET_EP
  read -r n seglen <<<"$(python3 -c "
d=float('$dur'); t=$TARGET_EP
n=max(1, round(d/t))
while d/n > 90: n+=1
while n>1 and d/n < 60: n-=1
print(n, d/n)")"
  printf '%s\t%s\t%s\t%s\t%s\n' "$slug" "$title" "$year" "$dur" "$n" >> "$META"
  echo "$title: ${dur}s -> $n episodes of ~${seglen}s"
  mkdir -p "$ROOT/series/$slug"
  for ((i=0; i<n; i++)); do
    start=$(python3 -c "print(round($i*$seglen,3))")
    if (( i == n-1 )); then len=$(python3 -c "print(round(float('$dur')-$i*$seglen,3))")
    else len=$(python3 -c "print(round($seglen,3))"); fi
    printf '%s\t%s\t%s\t%s\tep-%03d\n' "$slug" "$src" "$start" "$len" $((i+1)) >> "$PLAN"
  done
  # Series cover: vertical frame from ~30% into the film, 720x1280
  ct=$(python3 -c "print(round(float('$dur')*0.3,2))")
  ffmpeg -hide_banner -loglevel error -y -ss "$ct" -i "$src" -frames:v 1 \
    -vf "crop=trunc(ih*9/16/2)*2:ih,scale=720:1280:flags=lanczos,setsar=1" -q:v 3 "$ROOT/series/$slug/cover.jpg"
done

tr '\t' '\n' < "$PLAN" | xargs -d '\n' -n 5 -P "$JOBS" bash -c 'encode_episode "$@"' _

# manifest.json
python3 - "$ROOT" "$META" <<'PY'
import sys, os, json, subprocess
root, meta = sys.argv[1:]
lic = {
 "big-buck-bunny": ("CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/",
   "(c) copyright 2008, Blender Foundation / www.bigbuckbunny.org", "https://download.blender.org/demo/movies/BBB/bbb_sunflower_1080p_30fps_normal.mp4.zip"),
 "elephants-dream": ("CC BY 2.5", "https://creativecommons.org/licenses/by/2.5/",
   "(c) copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org", "https://download.blender.org/ED/elephantsdream-1024-h264-st-aac.mov"),
 "sintel": ("CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/",
   "(c) copyright Blender Foundation | durian.blender.org", "https://download.blender.org/durian/movies/Sintel.2010.720p.mkv.zip"),
 "tears-of-steel": ("CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/",
   "(CC) Blender Foundation | mango.blender.org", "https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov"),
}
def dur(p):
    return round(float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode().strip()), 2)
series = []
for i, line in enumerate(open(meta), 1):
    slug, title, year, d, n = line.rstrip("\n").split("\t")
    sdir = os.path.join(root, "series", slug)
    eps = []
    for ep in sorted(x for x in os.listdir(sdir) if x.startswith("ep-")):
        base = f"series/{slug}/{ep}"
        eps.append({
            "number": int(ep[3:]),
            "title": f"{title} - Episode {int(ep[3:])}",
            "duration": dur(os.path.join(sdir, ep, "video.mp4")),
            "mp4": f"{base}/video.mp4",
            "hls": f"{base}/hls/master.m3u8",
            "thumb": f"{base}/thumb.jpg",
        })
    l = lic[slug]
    series.append({
        "id": i, "title": title, "slug": slug, "year": int(year),
        "license": l[0], "licenseUrl": l[1], "credit": l[2], "source": l[3],
        "cover": f"series/{slug}/cover.jpg",
        "episodeCount": len(eps), "episodes": eps,
    })
out = {
    "name": "Shortsdrama local test media",
    "generatedBy": "scripts/make-episodes.sh",
    "format": {"mp4": "H.264 High + AAC, 720x1280 (9:16 center crop), ~1.8 Mbps, +faststart",
               "hls": "unencrypted MPEG-TS, 4 s segments, stream_0 720x1280 + stream_1 360x640"},
    "seriesCount": len(series),
    "totalEpisodes": sum(s["episodeCount"] for s in series),
    "series": series,
}
json.dump(out, open(os.path.join(root, "manifest.json"), "w"), indent=2, ensure_ascii=False)
print(f"manifest.json: {len(series)} series, {out['totalEpisodes']} episodes")
PY
rm -f "$PLAN" "$META"
echo "All done. Output in $ROOT"
