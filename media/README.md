# Shortsdrama local test media

> **Source and license:** every video in this library comes from the open-source movies of the
> [Blender Foundation](https://www.blender.org/about/projects/): *Big Buck Bunny* (2008), *Elephants Dream* (2006),
> *Sintel* (2010) and *Tears of Steel* (2012), downloaded from [download.blender.org](https://download.blender.org/).
> They are released under the Creative Commons Attribution license (CC BY 2.5 / 3.0), which allows reuse and
> modification as long as the Blender Foundation is credited. The films have only been cropped to 9:16 and cut
> into episodes for testing. Full attribution is in [CREDITS.md](CREDITS.md).

A local, offline test video library for the vertical short-drama app **Shortsdrama**. It holds 4 series and
39 episodes made from the Blender Foundation open movies (CC BY, see [CREDITS.md](CREDITS.md)). Everything is
static files, so it works in a sandbox with no internet once it has been built.

## Layout

```
manifest.json                 catalog: series -> episodes (duration, mp4, hls, thumb)
CREDITS.md                    CC BY attribution for each film
scripts/make-episodes.sh      regenerates the whole library from the source films
series/<slug>/cover.jpg       vertical series poster (720x1280)
series/<slug>/ep-001/
    video.mp4                 720x1280, H.264 High + AAC, ~1.5-1.9 Mbps, +faststart
    thumb.jpg                 episode thumbnail (360x640)
    hls/master.m3u8           HLS master playlist (unencrypted)
    hls/stream_0/index.m3u8   720x1280 rendition, 4 s .ts segments
    hls/stream_1/index.m3u8   360x640 rendition, 4 s .ts segments
```

Series slugs: `big-buck-bunny` (8 episodes), `elephants-dream` (9), `sintel` (12), `tears-of-steel` (10).
Each episode is 73–80 seconds long.

## Serve it locally

From the folder that contains this `media` folder (rename `shortsdrama-media` to `media`, or adjust the path):

```bash
npx serve media            # e.g. http://localhost:3000/manifest.json
# or
cd media && python -m http.server 8000   # e.g. http://localhost:8000/manifest.json
```

`npx serve` supports HTTP range requests (seeking inside `video.mp4` works) and sends the right HLS content types. Python 3.13's `http.server` ignores range requests and returns the whole file, so seeking in the MP4 can be slow or fail; prefer `npx serve`, nginx or Caddy. HLS playback works with either. If your app runs on another
origin (for example Vite on `localhost:5173`), you need CORS headers:
`npx serve media --cors`, or put the files in the app's `public/` folder.

### Play the MP4

```html
<video src="http://localhost:8000/series/sintel/ep-001/video.mp4"
       poster="http://localhost:8000/series/sintel/ep-001/thumb.jpg"
       playsinline controls></video>
```

### Play HLS with hls.js

Safari and iOS play HLS natively. Chrome, Firefox and Edge need [hls.js](https://github.com/video-dev/hls.js)
(`npm install hls.js`):

```ts
import Hls from "hls.js";

const video = document.querySelector("video")!;
const src = "http://localhost:8000/series/sintel/ep-001/hls/master.m3u8";

if (Hls.isSupported()) {
  const hls = new Hls();
  hls.loadSource(src);
  hls.attachMedia(video);
} else if (video.canPlayType("application/vnd.apple.mpegurl")) {
  video.src = src; // Safari
}
```

Without a bundler you can use the CDN build while online, or vendor `hls.min.js` for the offline sandbox.

### Read the catalog

```js
const { series } = await fetch("http://localhost:8000/manifest.json").then(r => r.json());
```

## Scaling up for load testing

The library is small on purpose. To simulate a much bigger catalog or many viewers:

1. **More titles without more disk:** duplicate the manifest entries with new ids and slugs, but point
   `mp4`, `hls`, `thumb` and `cover` at the existing files. For example, 4 series can become 10,000 fake
   series this way, which is useful for testing catalog, feed and list rendering.
   ```python
   import json, copy
   m = json.load(open("manifest.json"))
   base = m["series"]; out = []
   for i in range(2500):
       for s in base:
           c = copy.deepcopy(s)
           c["id"] = len(out) + 1
           c["slug"] = f'{s["slug"]}-{i:04d}'
           c["title"] = f'{s["title"]} #{i + 1}'
           out.append(c)          # media paths still point at the real files
   m["series"] = out; m["seriesCount"] = len(out)
   m["totalEpisodes"] = sum(len(s["episodes"]) for s in out)
   json.dump(m, open("manifest.large.json", "w"), indent=2)
   ```
2. **More distinct files:** copy or symlink series folders to new slugs
   (`cp -al series/sintel series/sintel-copy-01` uses hard links, so it costs almost no disk space) and
   point the manifest at them. This matters when you want to test CDN or cache behavior with different URLs.
3. **Concurrent viewers:** run a load tool (k6, autocannon, `wrk`) against the static server, requesting
   `master.m3u8`, the variant playlists and the `.ts` segments in playback order, or requesting MP4 byte
   ranges. Watch throughput and latency as you raise the number of virtual users.
4. **Simple static servers are not production servers.** `npx serve` and `python -m http.server` are fine for
   functional tests but become the bottleneck under heavy concurrency. For real load numbers, use nginx or
   Caddy, or your app's own backend.

## Regenerate

```bash
bash scripts/make-episodes.sh
```

Needs `ffmpeg`/`ffprobe` (with libx264), `curl` and `python3`. Install ffmpeg with
`sudo apt-get install -y ffmpeg` if it is missing. Source films are cached in
`../shortsdrama-media-src` (change with `SRC_DIR=...`) and downloaded from https://download.blender.org/
only if missing. Other options: `JOBS=4` (parallel encodes), `TARGET_EP=75` (target episode length),
`VBIT=1700k`, `LO_VBIT=500k` (bitrates), `SKIP_DOWNLOAD=1`. A full rebuild takes about 9 minutes on 8 cores.
