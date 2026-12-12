import { Link } from "react-router-dom"
import { Crown, Play, Star } from "lucide-react"
import type { Series } from "@/data/mock"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn, compact } from "@/lib/utils"

/** Gradient placeholder poster art (no copyrighted imagery). */
export function PosterArt({ s, className, showTitle = true }: { s: Series; className?: string; showTitle?: boolean }) {
  if (s.media) {
    return (
      <div className={cn("relative isolate overflow-hidden bg-black", className)}>
        <img src={s.media.cover} alt={`${s.title} poster`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        {showTitle && (
          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="font-display text-2xl leading-[0.95] text-white drop-shadow-lg">{s.title}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-white/70">{s.genre}</p>
          </div>
        )}
      </div>
    )
  }
  const [a, b, c] = s.gradient
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{
        background: `radial-gradient(120% 70% at ${20 + (s.hue % 60)}% 15%, ${b} 0%, ${a} 45%, ${c} 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-25 mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(255,255,255,.18) 0 2px, transparent 2px 14px), radial-gradient(circle at 70% 30%, rgba(255,255,255,.35), transparent 35%)",
        }}
      />
      <div className="absolute left-1/2 top-[28%] h-[38%] w-[55%] -translate-x-1/2 rounded-full bg-black/25 blur-md" />
      <div className="absolute left-1/2 top-[40%] h-[55%] w-[80%] -translate-x-1/2 rounded-t-[50%] bg-black/30 blur-[2px]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      {showTitle && (
        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="font-display text-2xl leading-[0.95] text-white drop-shadow-lg">{s.title}</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-white/70">{s.genre}</p>
        </div>
      )}
    </div>
  )
}

export function PosterCard({
  s,
  rank,
  progress,
  episode,
  className,
  to,
}: {
  s: Series
  rank?: number
  progress?: number
  episode?: number
  className?: string
  to?: string
}) {
  return (
    <Link to={to ?? `/series/${s.id}`} className={cn("group relative block shrink-0", className)}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg ring-1 ring-white/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-primary/80 group-hover:shadow-[0_12px_40px_-12px_rgba(220,38,38,.6)]">
        <PosterArt s={s} className="h-full w-full" showTitle={progress === undefined} />
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary shadow-lg">
            <Play className="size-5 fill-white text-white" />
          </span>
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {s.exclusive && (
            <Badge variant="gold" className="px-1.5 text-[10px]">
              <Crown /> EXCLUSIVE
            </Badge>
          )}
          {s.isNew && !s.exclusive && <Badge className="px-1.5 text-[10px]">NEW</Badge>}
        </div>
        <div className="absolute right-2 top-2 flex items-center gap-0.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold backdrop-blur">
          <Star className="size-2.5 fill-gold text-gold" /> {s.rating}
        </div>
        {progress !== undefined && (
          <div className="absolute inset-x-0 bottom-0 bg-black/50 p-2 pt-1">
            <p className="mb-1 text-[10px] text-white/80">EP {episode} · {progress}%</p>
            <Progress value={progress} className="h-1" />
          </div>
        )}
      </div>
      {rank !== undefined && (
        <span
          className="font-display pointer-events-none absolute -left-7 bottom-8 z-10 text-[120px] leading-none text-[#0a0a0a]"
          style={{ WebkitTextStroke: "3px #dc2626", paintOrder: "stroke fill" }}
        >
          {rank}
        </span>
      )}
      <div className={cn("mt-2", rank !== undefined && "pl-8")}>
        <p className="truncate text-sm font-medium">{s.title}</p>
        <p className="text-xs text-muted-foreground">
          {compact(s.views)} views · {s.episodes} eps
        </p>
      </div>
    </Link>
  )
}
