// Mock data for the Shortsdrama UI layout. Nothing here is real,
// except the four playable "Originals" from data/media.ts (local test media in /media).
import { formatDuration, originals, type SeriesMedia } from "@/data/media"

export type Series = {
  id: string
  title: string
  tagline: string
  genre: string
  tags: string[]
  episodes: number
  views: number
  likes: number
  rating: number
  year: number
  status: "Completed" | "Ongoing"
  watchThrough: number // % of viewers who finish ep 1
  gradient: [string, string, string]
  hue: number
  rank?: number
  isNew?: boolean
  exclusive?: boolean
  /** Present only for series backed by real media files. */
  media?: SeriesMedia
}

export const gradients: [string, string, string][] = [
  ["#7f1d1d", "#dc2626", "#1c1917"],
  ["#78350f", "#f59e0b", "#1c1917"],
  ["#0f172a", "#1e3a8a", "#020617"],
  ["#14532d", "#16a34a", "#052e16"],
  ["#450a0a", "#991b1b", "#0a0a0a"],
  ["#1c1917", "#78716c", "#0c0a09"],
  ["#431407", "#ea580c", "#1c1917"],
  ["#0c4a6e", "#0284c7", "#082f49"],
  ["#3f3f46", "#a16207", "#18181b"],
  ["#7c2d12", "#b91c1c", "#1c0a05"],
  ["#134e4a", "#0d9488", "#042f2e"],
  ["#292524", "#b45309", "#0c0a09"],
]

const titles: [string, string, string][] = [
  ["The Billionaire's Secret Bride", "She signed the contract. He broke every rule.", "Romance"],
  ["Revenge of the Discarded Heiress", "They threw her out. She bought the company.", "Revenge"],
  ["Married to the Mafia King", "One night. One vow. A lifetime of danger.", "Mafia"],
  ["My CEO Is a Werewolf", "Full moon. Board meeting. Trouble.", "Fantasy"],
  ["Reborn as the Villainess", "Second life. First move: ruin them all.", "Rebirth"],
  ["The Hidden Heir", "A janitor by day. The true owner by night.", "Drama"],
  ["Fated to the Alpha", "The bond can't be broken. Not even by her.", "Fantasy"],
  ["Contract Wife of the Cold Duke", "90 days. No feelings. Oops.", "Romance"],
  ["The Intern Who Owned the Bank", "Underestimated. Undefeated.", "Drama"],
  ["Love After the Crash", "He lost his memory. She lost everything else.", "Romance"],
  ["Crown of Ashes", "A kingdom falls. A queen rises.", "Historical"],
  ["Secret Agent Nanny", "Protect the kids. Don't fall for the dad.", "Thriller"],
  ["The Last Luna", "Hunted for her blood. Feared for her power.", "Fantasy"],
  ["Ex-Husband, Meet My New Empire", "He left at the altar. She built a throne.", "Revenge"],
  ["Doctor's Double Life", "Saving lives by day. Settling scores by night.", "Thriller"],
  ["Twin Swap", "Same face. Different fortune.", "Drama"],
  ["The Prince's Bodyguard", "Sworn to protect him. Forbidden to love him.", "Romance"],
  ["Midnight Heiress", "Inheritance at midnight. Betrayal by dawn.", "Mystery"],
  ["Back From the Dead", "They buried her. She came back for them.", "Revenge"],
  ["Campus Crush Confessions", "Anonymous notes. Very obvious feelings.", "Youth"],
  ["The Chef and the Critic", "One star apart. One kitchen together.", "Romance"],
  ["Dragon Lord's Bride", "Ancient pact. Modern girl. Fire everywhere.", "Fantasy"],
  ["Runaway Princess", "The crown chased her across three cities.", "Drama"],
  ["Betting on Forever", "He wagered a year. She won his heart.", "Romance"],
]

const generated: Series[] = titles.map(([title, tagline, genre], i) => ({
  id: `s${i + 1}`,
  title,
  tagline,
  genre,
  tags: [genre, ["Billionaire", "Strong Female Lead", "Enemies to Lovers", "Second Chance", "Hidden Identity"][i % 5], ["HD", "Dubbed", "Original"][i % 3]],
  episodes: [60, 72, 85, 48, 96, 64, 80][i % 7],
  views: Math.round((120 - i * 4.3 + (i % 3) * 7) * 1_000_000),
  likes: Math.round((9.4 - i * 0.3) * 1_000_000),
  rating: +(9.8 - (i % 9) * 0.12).toFixed(1),
  year: 2024 + (i % 3),
  status: i % 4 === 0 ? "Ongoing" : "Completed",
  watchThrough: Math.round(92 - (i % 11) * 2.3),
  gradient: gradients[i % gradients.length],
  hue: (i * 37) % 360,
  rank: i < 10 ? i + 1 : undefined,
  isNew: i % 5 === 2,
  exclusive: i % 3 === 0,
}))

/** Mock catalog plus the playable originals (appended, so existing row indices stay valid). */
export const series: Series[] = [...generated, ...originals]

export const getSeries = (id?: string) => series.find((s) => s.id === id) ?? series[0]

export const genres = ["All", "Romance", "Revenge", "Mafia", "Fantasy", "Rebirth", "Drama", "Thriller", "Historical", "Mystery", "Youth", "Comedy", "Action", "Family"]

export const rows: { title: string; subtitle?: string; ids: number[]; ranked?: boolean }[] = [
  { title: "Shortsdrama Originals", subtitle: "Real episodes, playable right now", ids: [24, 25, 26, 27] },
  { title: "Trending Now", subtitle: "Most watched in the last 24 hours", ids: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ranked: true },
  { title: "Continue Watching", subtitle: "Synced across your TV, phone and web", ids: [5, 11, 2, 14, 8] },
  { title: "New Releases", subtitle: "Fresh drops every Friday", ids: [12, 7, 17, 2, 22, 10, 19, 15] },
  { title: "Billionaire Romance", ids: [0, 7, 13, 16, 20, 23, 9, 3] },
  { title: "Revenge & Comebacks", ids: [1, 13, 18, 8, 4, 15, 14] },
  { title: "Fantasy & Werewolves", ids: [3, 6, 12, 21, 4, 10] },
  { title: "Because You Watched “Married to the Mafia King”", ids: [2, 11, 17, 5, 18, 1, 22] },
  { title: "Short & Sweet Under 50 Episodes", ids: [3, 10, 19, 20, 6, 12, 16] },
]

export const heroSlides = [originals[0], series[0], series[2], originals[1], series[4], series[10]]

export type Episode = { number: number; title: string; duration: string; views: number }

export function episodesFor(s: Series): Episode[] {
  if (s.media) {
    return s.media.episodes.map((e) => ({
      number: e.number,
      title: e.number === 1 ? "The Beginning" : e.number === s.episodes ? "Finale" : `Episode ${e.number}`,
      duration: formatDuration(e.duration),
      views: Math.round(s.views / (1 + e.number * 0.08)),
    }))
  }
  return Array.from({ length: s.episodes }, (_, i) => {
    const n = i + 1
    const secs = 60 + ((n * 17 + s.title.length) % 120)
    return {
      number: n,
      title: n === 1 ? "The Beginning" : n === s.episodes ? "Finale" : `Episode ${n}`,
      duration: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`,
      views: Math.round(s.views / (1 + n * 0.08)),
    }
  })
}

export type ContinueItem = { seriesId: string; episode: number; progress: number; device: string; lastWatched: string }
export const continueWatching: ContinueItem[] = [
  { seriesId: "s6", episode: 14, progress: 62, device: "Living Room TV", lastWatched: "12 min ago" },
  { seriesId: "s12", episode: 8, progress: 30, device: "iPhone", lastWatched: "3 hours ago" },
  { seriesId: "s3", episode: 41, progress: 88, device: "Web · Chrome", lastWatched: "Yesterday" },
  { seriesId: "s15", episode: 3, progress: 15, device: "Android", lastWatched: "2 days ago" },
  { seriesId: "s9", episode: 22, progress: 50, device: "iPad", lastWatched: "4 days ago" },
  { seriesId: "s1", episode: 10, progress: 97, device: "Web · Chrome", lastWatched: "5 days ago" },
]

export const devices = [
  { name: "Web · Chrome on Windows", last: "Active now", current: true },
  { name: "iPhone 16 Pro", last: "3 hours ago", current: false },
  { name: "Living Room TV · Android TV", last: "12 min ago", current: false },
  { name: "iPad Air", last: "4 days ago", current: false },
]

export const comments = [
  { user: "dramalover_88", text: "Episode 9 cliffhanger??? I need the next one NOW", likes: 12400, time: "2h" },
  { user: "kayla.watches", text: "The reveal at 1:42 gave me chills 🔥", likes: 8200, time: "5h" },
  { user: "midnight_binge", text: "Finished the whole season in one sitting. No regrets.", likes: 5100, time: "1d" },
  { user: "theo_k", text: "Best CEO drama of the year, no debate", likes: 2300, time: "1d" },
  { user: "rosa.m", text: "Second watch and it hits even harder", likes: 980, time: "3d" },
]

// For You feed — ranked by watch-through rate
export const forYouFeed = [...series].sort((a, b) => b.watchThrough - a.watchThrough).slice(0, 8)

// Creator dashboard
export type UploadItem = {
  id: string
  file: string
  series: string
  episode: number
  size: string
  status: "Uploading" | "Queued" | "Transcoding" | "DRM packaging" | "Published" | "Failed"
  progress: number
  renditions: string
}
export const uploadQueue: UploadItem[] = [
  { id: "u1", file: "bride_ep61_master.mov", series: "The Billionaire's Secret Bride", episode: 61, size: "1.8 GB", status: "Uploading", progress: 42, renditions: "—" },
  { id: "u2", file: "bride_ep62_master.mov", series: "The Billionaire's Secret Bride", episode: 62, size: "1.6 GB", status: "Uploading", progress: 18, renditions: "—" },
  { id: "u3", file: "bride_ep63_master.mov", series: "The Billionaire's Secret Bride", episode: 63, size: "1.9 GB", status: "Queued", progress: 0, renditions: "—" },
  { id: "u4", file: "mafia_ep41_4k.mxf", series: "Married to the Mafia King", episode: 41, size: "3.2 GB", status: "Transcoding", progress: 73, renditions: "1080p ✓ · 720p ✓ · 480p …" },
  { id: "u5", file: "mafia_ep42_4k.mxf", series: "Married to the Mafia King", episode: 42, size: "3.0 GB", status: "Transcoding", progress: 31, renditions: "1080p ✓ · 720p …" },
  { id: "u6", file: "heiress_ep12_final.mp4", series: "Revenge of the Discarded Heiress", episode: 12, size: "980 MB", status: "DRM packaging", progress: 88, renditions: "All 5 ladders ✓" },
  { id: "u7", file: "heiress_ep11_final.mp4", series: "Revenge of the Discarded Heiress", episode: 11, size: "1.1 GB", status: "Published", progress: 100, renditions: "All 5 ladders ✓" },
  { id: "u8", file: "luna_ep03_raw.mov", series: "The Last Luna", episode: 3, size: "2.4 GB", status: "Failed", progress: 56, renditions: "Corrupt audio track" },
  { id: "u9", file: "luna_ep04_raw.mov", series: "The Last Luna", episode: 4, size: "2.2 GB", status: "Published", progress: 100, renditions: "All 5 ladders ✓" },
]

export const pipelineHourly = [6200, 7100, 6800, 7900, 8400, 9100, 8700, 9600, 10200, 9800, 9400, 8900, 9300, 9700, 10100, 10500, 9900, 9200, 8800, 9500, 9700, 9400, 9000, 8600]

export const creatorSeries = [
  { id: "s1", episodes: 60, published: 58, views: 118_000_000, status: "Live" },
  { id: "s3", episodes: 85, published: 40, views: 96_400_000, status: "Live" },
  { id: "s2", episodes: 72, published: 12, views: 41_200_000, status: "Live" },
  { id: "s13", episodes: 48, published: 0, views: 0, status: "In review" },
]

// Admin / ops
export const concurrencySeries = [4.1, 4.0, 3.8, 3.6, 3.5, 3.9, 4.6, 5.4, 6.1, 6.6, 6.9, 7.2, 7.4, 7.1, 7.0, 7.3, 7.8, 8.4, 9.1, 9.6, 9.9, 9.4, 8.6, 7.5]
export const spikeSeries = [0.6, 0.7, 0.7, 0.8, 0.9, 1.0, 1.1, 3.8, 4.6, 5.0, 5.1, 4.9, 4.4, 3.9, 3.4, 3.0, 2.6, 2.3, 2.0, 1.8]
export const regionLoad = [
  { region: "North America", viewers: 3_420_000, cdn: "Healthy", latency: 38, cacheHit: 97.4 },
  { region: "Europe", viewers: 2_180_000, cdn: "Healthy", latency: 44, cacheHit: 96.8 },
  { region: "Southeast Asia", viewers: 2_640_000, cdn: "Healthy", latency: 52, cacheHit: 95.9 },
  { region: "Latin America", viewers: 1_110_000, cdn: "Degraded", latency: 91, cacheHit: 89.2 },
  { region: "Middle East & Africa", viewers: 470_000, cdn: "Healthy", latency: 67, cacheHit: 94.1 },
  { region: "Oceania", viewers: 180_000, cdn: "Healthy", latency: 41, cacheHit: 97.1 },
]
export const drmStatus = [
  { name: "Widevine L1/L3", platform: "Android · Chrome · Android TV", licenses: "4.8M / min", success: 99.97, status: "Operational" },
  { name: "FairPlay", platform: "iOS · Safari · Apple TV", licenses: "2.9M / min", success: 99.99, status: "Operational" },
  { name: "PlayReady", platform: "Windows · Xbox · Smart TVs", licenses: "1.1M / min", success: 99.91, status: "Operational" },
  { name: "Signed session URLs", platform: "All · 90s TTL rotation", licenses: "8.8M / min", success: 99.99, status: "Operational" },
  { name: "Forensic watermarking", platform: "Invisible per-session marks", licenses: "—", success: 100, status: "Operational" },
]
export const opsEvents = [
  { time: "11:32", level: "info", text: "Finale drop scheduled: “Crown of Ashes” Ep 64 at 20:00 ET — pre-warm 5M sessions" },
  { time: "11:28", level: "warn", text: "LATAM edge PoP São Paulo cache hit fell to 89.2% — rebalancing to Miami" },
  { time: "11:15", level: "info", text: "Transcode pipeline throughput 9,700 episodes/hr" },
  { time: "10:58", level: "info", text: "Auto-scaled origin shield from 120 → 180 nodes" },
  { time: "10:41", level: "error", text: "Upload ingest node ing-07 failed health check — drained automatically" },
  { time: "10:20", level: "info", text: "Peak concurrent viewers today: 9.9M" },
]
