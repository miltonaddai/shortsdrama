import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, Crown, Info, Play, Plus, Volume2, VolumeX } from "lucide-react"
import { continueWatching, heroSlides, rows, series } from "@/data/mock"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SeriesRow } from "@/components/SeriesRow"
import { compact, cn } from "@/lib/utils"

function Hero() {
  const [idx, setIdx] = useState(0)
  const [muted, setMuted] = useState(true)
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % heroSlides.length), 7000)
    return () => clearInterval(t)
  }, [])
  const s = heroSlides[idx]
  const [, b] = s.gradient
  return (
    <section className="relative h-[62vh] min-h-[480px] w-full overflow-hidden">
      {heroSlides.map((h, i) => {
        const [ha, hb, hc] = h.gradient
        return (
          <div
            key={h.id}
            className={cn("absolute inset-0 transition-opacity duration-1000", i === idx ? "opacity-100" : "opacity-0")}
            style={{ background: `radial-gradient(90% 120% at 75% 30%, ${hb} 0%, ${ha} 40%, ${hc} 80%)` }}
          >
            <div
              className="absolute inset-0 opacity-20 mix-blend-overlay"
              style={{ backgroundImage: "repeating-linear-gradient(100deg, rgba(255,255,255,.2) 0 2px, transparent 2px 22px)" }}
            />
            {/* faux vertical key-art silhouettes */}
            <div className="absolute right-[8%] top-[12%] hidden h-[80%] aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black/25 shadow-2xl backdrop-blur-sm lg:block">
              {h.media && i === idx && (
                <video src={h.media.episodes[0].mp4} poster={h.media.cover} autoPlay muted={muted} loop playsInline className="h-full w-full object-cover" />
              )}
            </div>
            <div className="absolute right-[22%] top-[22%] hidden h-[70%] aspect-[9/16] -rotate-6 rounded-2xl border border-white/10 bg-black/20 shadow-2xl lg:block" />
          </div>
        )
      })}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />

      <div className="relative flex h-full max-w-3xl flex-col justify-end px-6 pb-14 lg:px-10">
        <div className="mb-4 flex items-center gap-2">
          <Badge>#{idx + 1} in {s.genre} today</Badge>
          {s.exclusive && (
            <Badge variant="gold">
              <Crown /> SHORTSDRAMA ORIGINAL
            </Badge>
          )}
        </div>
        <h1 className="font-display text-7xl leading-[0.9] drop-shadow-xl xl:text-8xl" style={{ textShadow: `0 0 60px ${b}` }}>
          {s.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/85">{s.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="text-gold">★ {s.rating}</span>
          <span>{s.year}</span>
          <span>{s.episodes} episodes · 1–3 min</span>
          <span>{compact(s.views)} views</span>
          <span className="rounded border border-white/30 px-1.5 text-xs">16+</span>
          {s.tags.map((t) => (
            <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/80">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button size="xl" asChild>
            <Link to={`/watch/${s.id}/1`}>
              <Play className="fill-current" /> Watch Episode 1
            </Link>
          </Button>
          <Button size="xl" variant="secondary" className="bg-white/15 hover:bg-white/25">
            <Plus /> My List
          </Button>
          <Button size="xl" variant="ghost" asChild>
            <Link to={`/series/${s.id}`}>
              <Info /> Details
            </Link>
          </Button>
        </div>
      </div>

      <div className="absolute bottom-10 right-6 flex items-center gap-3 lg:right-10">
        <Button variant="outline" size="icon" className="rounded-full bg-black/40" onClick={() => setMuted((m) => !m)}>
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
        <Button variant="outline" size="icon" className="rounded-full bg-black/40" onClick={() => setIdx((idx - 1 + heroSlides.length) % heroSlides.length)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" className="rounded-full bg-black/40" onClick={() => setIdx((idx + 1) % heroSlides.length)}>
          <ChevronRight />
        </Button>
        <div className="ml-2 flex gap-1.5">
          {heroSlides.map((h, i) => (
            <button key={h.id} onClick={() => setIdx(i)} className={cn("h-1.5 rounded-full transition-all cursor-pointer", i === idx ? "w-8 bg-primary" : "w-3 bg-white/40")} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div className="pb-12">
      <Hero />
      <div className="-mt-6 flex flex-col gap-8">
        {rows.map((r) => {
          const items = r.ids.map((i) => series[i])
          const isContinue = r.title === "Continue Watching"
          return (
            <SeriesRow
              key={r.title}
              title={r.title}
              subtitle={r.subtitle}
              items={items}
              ranked={r.ranked}
              progressFor={
                isContinue
                  ? (s) => {
                      const c = continueWatching.find((x) => x.seriesId === s.id)
                      return c ? { progress: c.progress, episode: c.episode } : { progress: 35, episode: 4 }
                    }
                  : undefined
              }
            />
          )
        })}
      </div>
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t px-6 py-6 text-xs text-muted-foreground lg:px-10">
        <span>© 2026 Shortsdrama · 50,000 series · 2,000,000 episodes</span>
        <span className="flex gap-4">
          <a href="#">Terms</a>
          <a href="#">Privacy</a>
          <a href="#">Creator Program</a>
          <Link to="/admin">Status</Link>
        </span>
      </footer>
    </div>
  )
}
