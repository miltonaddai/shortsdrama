// Mock data served by the Express API. Mirrors the frontend mock data; no database.
export const series = [
  { id: "s1", title: "The Billionaire's Secret Bride", genre: "Romance", episodes: 60, views: 120_000_000 },
  { id: "s2", title: "Revenge of the Discarded Heiress", genre: "Revenge", episodes: 72, views: 116_000_000 },
  { id: "s3", title: "Married to the Mafia King", genre: "Mafia", episodes: 85, views: 125_000_000 },
  { id: "s4", title: "My CEO Is a Werewolf", genre: "Fantasy", episodes: 48, views: 107_000_000 },
  { id: "s5", title: "Reborn as the Villainess", genre: "Rebirth", episodes: 96, views: 103_000_000 },
]

export const continueWatching = [
  { seriesId: "s6", episode: 14, progress: 62, device: "Living Room TV" },
  { seriesId: "s12", episode: 8, progress: 30, device: "iPhone" },
  { seriesId: "s3", episode: 41, progress: 88, device: "Web · Chrome" },
]

export const ops = {
  concurrentViewers: 8_600_000,
  concurrentCapacityTarget: 10_000_000,
  monthlyActiveUsers: 100_000_000,
  catalog: { series: 50_000, episodes: 2_000_000 },
  transcodeThroughputPerHour: 9_700,
  drm: [
    { name: "Widevine", status: "Operational", successRate: 99.97 },
    { name: "FairPlay", status: "Operational", successRate: 99.99 },
    { name: "PlayReady", status: "Operational", successRate: 99.91 },
  ],
  loadTest: { scenario: "Finale drop", peakViewers: 5_100_000, rampSeconds: 90, errorRate: 0.0004, result: "PASS" },
}
