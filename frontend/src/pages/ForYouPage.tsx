import type { ReactNode } from "react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Bookmark, ChevronDown, ChevronUp, Flame, Heart, MessageCircle, Play, Share2, Sparkles, TrendingUp } from "lucide-react"
import { forYouFeed } from "@/data/mock"
import { PosterArt } from "@/components/Poster"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn, compact } from "@/lib/utils"

export default function ForYouPage() {
  const [idx, setIdx] = useState(0)
  const [tab, setTab] = useState<"foryou" | "following">("foryou")
  const s = forYouFeed[idx]
  const next = forYouFeed[(idx + 1) % forYouFeed.length]
  const prev = forYouFeed[(idx - 1 + forYouFeed.length) % forYouFeed.length]

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      <div className="absolute inset-0 opacity-30 blur-3xl" style={{ background: `radial-gradient(50% 70% at 50% 50%, ${s.gradient[1]}, #0a0a0a 80%)` }} />

      {/* left: ranking explanation */}
      <aside className="relative hidden w-[340px] shrink-0 flex-col gap-4 overflow-y-auto p-6 lg:flex">
        <div className="flex rounded-full border bg-card p-1 text-sm">
          {(["foryou", "following"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={cn("flex-1 rounded-full py-1.5 font-medium cursor-pointer", tab === t ? "bg-primary" : "text-muted-foreground")}>
              {t === "foryou" ? "For You" : "Following"}
            </button>
          ))}
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="size-4" />
            <span className="text-xs font-semibold uppercase tracking-widest">Ranked by watch-through</span>
          </div>
          <p className="mt-3 font-display text-6xl leading-none">{s.watchThrough}%</p>
          <p className="text-sm text-muted-foreground">of viewers finished episode 1</p>
          <Progress value={s.watchThrough} className="mt-3" />
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Avg. completion" value={`${s.watchThrough - 6}%`} />
            <Stat label="Swipe-away" value={`${100 - s.watchThrough}%`} />
            <Stat label="Replays" value={`${(s.views / 9_000_000).toFixed(1)}M`} />
            <Stat label="Shares" value={compact(s.likes / 4)} />
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Why you're seeing this</p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <TrendingUp className="size-4 text-success" /> High completion among {s.genre} fans
            </li>
            <li className="flex items-center gap-2">
              <Flame className="size-4 text-primary" /> Trending in your region
            </li>
            <li className="flex items-center gap-2">
              <Heart className="size-4 text-gold" /> Similar to 3 series you saved
            </li>
          </ul>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Feed queue</p>
          <div className="space-y-2">
            {forYouFeed.map((f, i) => (
              <button key={f.id} onClick={() => setIdx(i)} className={cn("flex w-full items-center gap-3 rounded-lg p-2 text-left cursor-pointer", i === idx ? "bg-primary/15" : "hover:bg-white/5")}>
                <span className="w-5 text-center font-display text-xl text-muted-foreground">{i + 1}</span>
                <PosterArt s={f} className="h-12 w-8 rounded" showTitle={false} />
                <span className="min-w-0 flex-1 truncate text-sm">{f.title}</span>
                <span className="text-xs text-success">{f.watchThrough}%</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* center feed */}
      <div className="relative flex flex-1 items-center justify-center gap-6">
        {/* peek of previous / next */}
        <div className="pointer-events-none absolute left-1/2 top-0 hidden h-[18%] -translate-x-[60%] -translate-y-[55%] opacity-40 xl:block" style={{ aspectRatio: "9/16" }}>
          <PosterArt s={prev} className="h-full w-full rounded-2xl" />
        </div>

        <div className="relative h-[calc(100%-2rem)]" style={{ aspectRatio: "9 / 16" }}>
          <div className="relative h-full w-full overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-2xl">
            <PosterArt s={s} className="h-full w-full" showTitle={false} />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85" />
            <div className="absolute left-3 top-3 flex gap-2">
              <Badge variant="glass">Preview · EP 1</Badge>
              <Badge variant="success">{s.watchThrough}% watch-through</Badge>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-black/40 backdrop-blur">
                <Play className="size-7 fill-white text-white" />
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-sm font-semibold">@shortsdrama.originals</p>
              <h2 className="mt-1 font-display text-4xl leading-none">{s.title}</h2>
              <p className="mt-2 text-sm text-white/80">{s.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {s.tags.map((t) => (
                  <span key={t} className="text-xs font-medium text-white/90">
                    #{t.replace(/\s/g, "")}
                  </span>
                ))}
              </div>
              <Button className="mt-4 w-full" size="lg" asChild>
                <Link to={`/watch/${s.id}/1`}>
                  <Play className="fill-current" /> Watch full series · {s.episodes} episodes
                </Link>
              </Button>
              <Progress value={45} className="mt-3 h-1 bg-white/20" />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5">
          <Button variant="secondary" size="icon-lg" className="rounded-full" onClick={() => setIdx((idx - 1 + forYouFeed.length) % forYouFeed.length)}>
            <ChevronUp className="size-6" />
          </Button>
          <Rail icon={<Heart className="size-6" />} label={compact(s.likes)} />
          <Rail icon={<MessageCircle className="size-6" />} label="12.4K" />
          <Rail icon={<Bookmark className="size-6" />} label="Save" />
          <Rail icon={<Share2 className="size-6" />} label="Share" />
          <Button variant="secondary" size="icon-lg" className="rounded-full" onClick={() => setIdx((idx + 1) % forYouFeed.length)}>
            <ChevronDown className="size-6" />
          </Button>
        </div>

        <div className="hidden flex-col items-center gap-2 2xl:flex">
          <PosterArt s={next} className="h-56 w-[126px] rounded-xl opacity-50 ring-1 ring-white/10" />
          <span className="text-xs text-muted-foreground">Next up · swipe</span>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 p-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  )
}

function Rail({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <button className="flex flex-col items-center gap-1 cursor-pointer">
      <span className="flex size-12 items-center justify-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20">{icon}</span>
      <span className="text-xs text-white/80">{label}</span>
    </button>
  )
}
