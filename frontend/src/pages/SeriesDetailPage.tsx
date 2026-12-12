import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Bookmark, Crown, Play, Share2, Star, ThumbsUp } from "lucide-react"
import { episodesFor, getSeries, series } from "@/data/mock"
import { PosterArt } from "@/components/Poster"
import { SeriesRow } from "@/components/SeriesRow"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn, compact } from "@/lib/utils"

export default function SeriesDetailPage() {
  const { id } = useParams()
  const s = getSeries(id)
  const eps = episodesFor(s)
  const [range, setRange] = useState(0)
  const ranges = Array.from({ length: Math.ceil(eps.length / 30) }, (_, i) => [i * 30 + 1, Math.min((i + 1) * 30, eps.length)])
  const shown = eps.slice(range * 30, range * 30 + 30)
  const [a, b, c] = s.gradient
  const similar = series.filter((x) => x.id !== s.id && (x.genre === s.genre || true)).slice(0, 10)

  return (
    <div className="pb-12">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: `radial-gradient(80% 100% at 80% 20%, ${b}, ${a} 45%, ${c} 85%)` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-[#0a0a0a]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        <div className="relative grid gap-8 px-6 pb-10 pt-10 lg:grid-cols-[300px_1fr] lg:px-10 xl:grid-cols-[340px_1fr]">
          <div className="relative mx-auto w-[260px] lg:w-full">
            <PosterArt s={s} className="aspect-[2/3] rounded-xl shadow-2xl ring-1 ring-white/10" />
          </div>
          <div className="flex flex-col justify-end">
            <div className="mb-3 flex flex-wrap gap-2">
              {s.exclusive && (
                <Badge variant="gold">
                  <Crown /> EXCLUSIVE
                </Badge>
              )}
              <Badge variant="glass">{s.status}</Badge>
              <Badge variant="glass">{s.episodes} episodes</Badge>
            </div>
            <h1 className="font-display text-6xl leading-[0.9] xl:text-7xl">{s.title}</h1>
            <p className="mt-3 text-lg text-white/85">{s.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1 text-gold">
                <Star className="size-4 fill-gold" /> {s.rating}
              </span>
              <span>{compact(s.views)} views</span>
              <span>{compact(s.likes)} likes</span>
              <span>{s.episodes} episodes</span>
              <span>{s.year}</span>
              <span>{s.watchThrough}% finish episode 1</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {s.tags.map((t) => (
                <Link key={t} to="/browse" className="rounded-full border px-3 py-1 text-xs text-white/80 hover:border-primary">
                  {t}
                </Link>
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              When a contract marriage turns into a battle of pride, two strangers discover the one thing they swore never to feel. Betrayal, secrets and a twist in
              every 90-second episode keep {compact(s.views)} viewers coming back for more.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="xl" asChild>
                <Link to={`/watch/${s.id}/1`}>
                  <Play className="fill-current" /> Play Episode 1
                </Link>
              </Button>
              <Button size="xl" variant="secondary" className="bg-white/15">
                <Bookmark /> Save
              </Button>
              <Button size="xl" variant="secondary" className="bg-white/15">
                <ThumbsUp /> Like
              </Button>
              <Button size="xl" variant="ghost">
                <Share2 /> Share
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="px-6 lg:px-10">
        <Tabs defaultValue="episodes">
          <TabsList className="h-11 bg-card">
            <TabsTrigger value="episodes">Episodes</TabsTrigger>
            <TabsTrigger value="cast">Cast & Crew</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="episodes" className="pt-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {ranges.map(([lo, hi], i) => (
                  <button
                    key={lo}
                    onClick={() => setRange(i)}
                    className={cn("rounded-md border px-3 py-1.5 text-sm cursor-pointer", i === range ? "border-primary bg-primary/15" : "text-muted-foreground hover:bg-white/5")}
                  >
                    {lo}–{hi}
                  </button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Every episode is free to watch</p>
            </div>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 xl:grid-cols-15">
              {shown.map((e) => (
                <Link
                  key={e.number}
                  to={`/watch/${s.id}/${e.number}`}
                  className="relative flex aspect-square flex-col items-center justify-center rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/25"
                >
                  <span className="text-base font-semibold">{e.number}</span>
                  <span className="text-[10px] text-muted-foreground">{e.duration}</span>
                </Link>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="cast" className="pt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {["Ava Monroe · Lead", "Julian Cross · Lead", "Mira Hale · Rival", "Director: Lena Park"].map((p, i) => (
                <div key={p} className="flex items-center gap-3 rounded-xl border bg-card p-4">
                  <div className="size-12 rounded-full" style={{ background: `linear-gradient(135deg, ${s.gradient[i % 3]}, #0a0a0a)` }} />
                  <span className="text-sm">{p}</span>
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="pt-4 text-sm text-muted-foreground">
            4.8 average from 212K ratings. “Couldn’t stop at episode 10.”
          </TabsContent>
        </Tabs>
      </div>

      <div className="mt-10">
        <SeriesRow title="More Like This" items={similar} />
      </div>

    </div>
  )
}
