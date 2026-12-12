// Real playable media: the local test library in /media (served by the backend at /media,
// proxied by Vite). Built from the Blender Foundation open movies, CC BY — see media/CREDITS.md.
// Durations mirror media/manifest.json.
import type { Series } from "@/data/mock"

export const MEDIA_BASE = "/media"

export type MediaEpisode = { number: number; duration: number; mp4: string; hls: string; thumb: string }
export type SeriesMedia = {
  slug: string
  cover: string
  film: string
  license: string
  licenseUrl: string
  credit: string
  episodes: MediaEpisode[]
}

type Def = {
  slug: string
  film: string
  title: string
  tagline: string
  genre: string
  tags: string[]
  year: number
  license: "CC BY 2.5" | "CC BY 3.0"
  credit: string
  durations: number[]
  gradient: [string, string, string]
}

const defs: Def[] = [
  {
    slug: "sintel",
    film: "Sintel (2010)",
    title: "Sintel",
    tagline: "She raised a dragon. Then the sky took it away.",
    genre: "Fantasy",
    tags: ["Fantasy", "Quest", "Original"],
    year: 2010,
    license: "CC BY 3.0",
    credit: "© copyright Blender Foundation | durian.blender.org",
    durations: [74.04, 74.08, 74.08, 74.08, 74.08, 74.08, 74.08, 74.08, 74.08, 74.04, 74.04, 74],
    gradient: ["#431407", "#ea580c", "#1c1917"],
  },
  {
    slug: "tears-of-steel",
    film: "Tears of Steel (2012)",
    title: "Tears of Steel",
    tagline: "To save the world, they have to break one heart again.",
    genre: "Action",
    tags: ["Sci-Fi", "Action", "Original"],
    year: 2012,
    license: "CC BY 3.0",
    credit: "(CC) Blender Foundation | mango.blender.org",
    durations: Array(10).fill(73.42),
    gradient: ["#0c4a6e", "#0284c7", "#082f49"],
  },
  {
    slug: "big-buck-bunny",
    film: "Big Buck Bunny (2008)",
    title: "Big Buck Bunny",
    tagline: "They picked on the wrong rabbit.",
    genre: "Comedy",
    tags: ["Comedy", "Revenge", "Family"],
    year: 2008,
    license: "CC BY 3.0",
    credit: "© copyright 2008, Blender Foundation / www.bigbuckbunny.org",
    durations: [79.4, 79.33, 79.37, 79.37, 79.33, 79.33, 79.37, 79.33],
    gradient: ["#14532d", "#16a34a", "#052e16"],
  },
  {
    slug: "elephants-dream",
    film: "Elephants Dream (2006)",
    title: "Elephants Dream",
    tagline: "A machine that never ends. A mind that won't wake up.",
    genre: "Mystery",
    tags: ["Mystery", "Surreal", "Original"],
    year: 2006,
    license: "CC BY 2.5",
    credit: "© copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org",
    durations: [73.17, 73.17, 73.21, 73.15, 73.87, 73.17, 73.21, 73.17, 73.15],
    gradient: ["#3f3f46", "#a16207", "#18181b"],
  },
]

const pad = (n: number) => String(n).padStart(3, "0")

function mediaFor(d: Def): SeriesMedia {
  const root = `${MEDIA_BASE}/series/${d.slug}`
  return {
    slug: d.slug,
    cover: `${root}/cover.jpg`,
    film: d.film,
    license: d.license,
    licenseUrl: `https://creativecommons.org/licenses/by/${d.license === "CC BY 2.5" ? "2.5" : "3.0"}/`,
    credit: d.credit,
    episodes: d.durations.map((duration, i) => {
      const ep = `${root}/ep-${pad(i + 1)}`
      return { number: i + 1, duration, mp4: `${ep}/video.mp4`, hls: `${ep}/hls/master.m3u8`, thumb: `${ep}/thumb.jpg` }
    }),
  }
}

/** The four playable "Originals", shaped like the mock catalog's series. */
export const originals: Series[] = defs.map((d, i) => ({
  id: `o${i + 1}`,
  title: d.title,
  tagline: d.tagline,
  genre: d.genre,
  tags: d.tags,
  episodes: d.durations.length,
  views: [48_200_000, 36_900_000, 61_400_000, 22_700_000][i],
  likes: [3_900_000, 2_800_000, 5_100_000, 1_600_000][i],
  rating: [9.7, 9.4, 9.6, 9.1][i],
  year: d.year,
  status: "Completed",
  watchThrough: [94, 91, 96, 88][i],
  gradient: d.gradient,
  hue: (i * 53) % 360,
  isNew: i === 1,
  exclusive: true,
  media: mediaFor(d),
}))

export const formatDuration = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, "0")}`

export const totalOriginalEpisodes = originals.reduce((n, s) => n + s.episodes, 0)
