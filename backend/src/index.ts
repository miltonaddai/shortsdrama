import cors from "cors"
import express from "express"
import { fileURLToPath } from "node:url"
import { continueWatching, ops, series } from "./data.js"

const app = express()
const port = Number(process.env.PORT ?? 4000)

app.use(cors())
app.use(express.json())

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "shortsdrama-backend", mock: true })
})

app.get("/api/series", (_req, res) => {
  res.json(series)
})

app.get("/api/series/:id", (req, res) => {
  const found = series.find((s) => s.id === req.params.id)
  if (!found) return res.status(404).json({ error: "Series not found" })
  const episodes = Array.from({ length: found.episodes }, (_, i) => ({ number: i + 1 }))
  res.json({ ...found, episodeList: episodes })
})

app.get("/api/continue-watching", (_req, res) => {
  res.json(continueWatching)
})

app.get("/api/ops", (_req, res) => {
  res.json(ops)
})

// Local test media library (Blender Foundation open movies, CC BY — see media/CREDITS.md).
// express.static handles HTTP range requests, so seeking inside video.mp4 works.
const mediaDir = fileURLToPath(new URL("../../media", import.meta.url))
app.use(
  "/media",
  express.static(mediaDir, {
    maxAge: "1h",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".m3u8")) res.setHeader("Content-Type", "application/vnd.apple.mpegurl")
      else if (filePath.endsWith(".ts")) res.setHeader("Content-Type", "video/mp2t")
    },
  })
)

app.listen(port, () => {
  console.log(`Shortsdrama mock API listening on http://localhost:${port}`)
})
