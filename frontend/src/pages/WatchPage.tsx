import type { ReactNode } from "react"
import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Bookmark,
  Captions,
  ChevronDown,
  ChevronUp,
  Heart,
  ListVideo,
  Maximize,
  MessageCircle,
  Pause,
  Play,
  Settings,
  Share2,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react"
import { comments, episodesFor, getSeries, series } from "@/data/mock"
import { PosterArt } from "@/components/Poster"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, compact } from "@/lib/utils"
import { formatDuration } from "@/data/media"

export default function WatchPage() {
  const { id, episode } = useParams()
  const navigate = useNavigate()
  const s = getSeries(id)
  const eps = episodesFor(s)
  const epNum = Math.min(Math.max(Number(episode) || 1, 1), s.episodes)
  const ep = eps[epNum - 1]
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [autoplay, setAutoplay] = useState(true)
  const [progress, setProgress] = useState(38)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const media = s.media?.episodes[epNum - 1]

  useEffect(() => {
    setProgress(media ? 0 : 8)
    setCurrentTime(0)
  }, [epNum, s.id])

  // Real video: keep the element in sync with play/pause.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (playing) {
      v.play().catch(() => {
        // Browsers block autoplay with sound until the user interacts: retry muted.
        v.muted = true
        setMuted(true)
        v.play().catch(() => setPlaying(false))
      })
    } else v.pause()
  }, [playing, media?.mp4])

  // Real video: when it ends, move to the next episode if autoplay is on.
  useEffect(() => {
    if (!media || progress < 100 || !autoplay) return
    const next = eps[epNum]
    if (!next) return
    const t = setTimeout(() => goTo(epNum + 1), 3000)
    return () => clearTimeout(t)
  }, [progress, autoplay, media?.mp4])

  const seek = (pct: number) => {
    const v = videoRef.current
    if (v && media) v.currentTime = (pct / 100) * (v.duration || media.duration)
    setProgress(pct)
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else playerRef.current?.requestFullscreen?.()
  }

  useEffect(() => {
    if (media || !playing) return
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 0.5)), 400)
    return () => clearInterval(t)
  }, [playing, media])

  const goTo = (n: number) => {
    if (n < 1 || n > s.episodes) return
    navigate(`/watch/${s.id}/${n}`)
  }

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* blurred backdrop */}
      <div className="absolute inset-0 scale-110 opacity-40 blur-3xl" style={{ background: `radial-gradient(60% 80% at 50% 50%, ${s.gradient[1]}, ${s.gradient[0]} 50%, #0a0a0a 100%)` }} />
      <div className="absolute inset-0 bg-[#0a0a0a]/60" />

      {/* left info panel */}
      <aside className="relative hidden w-[320px] shrink-0 flex-col justify-between p-6 xl:flex">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-6" onClick={() => navigate(-1)}>
            <ArrowLeft /> Back
          </Button>
          <Link to={`/series/${s.id}`}>
            <PosterArt s={s} className="aspect-[2/3] w-40 rounded-lg ring-1 ring-white/10" />
          </Link>
          <h1 className="mt-4 font-display text-4xl leading-none">{s.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{s.tagline}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {s.tags.map((t) => (
              <Badge key={t} variant="outline">
                {t}
              </Badge>
            ))}
          </div>
          <div className="mt-5 rounded-xl border bg-card/80 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Now playing</span>
              <span className="font-semibold">
                EP {epNum} / {s.episodes}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm">Autoplay next episode</span>
              <Switch checked={autoplay} onCheckedChange={setAutoplay} />
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="success">DRM · Widevine L1</Badge>
              <span>{media ? "720p · MP4" : "1080p · HLS"}</span>
            </div>
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Up next</p>
          <div className="flex gap-2">
            {series
              .filter((x) => x.id !== s.id)
              .sort((x, y) => Number(!!y.media) - Number(!!x.media))
              .slice(0, 3)
              .map((x) => (
                <Link key={x.id} to={`/series/${x.id}`} className="flex-1">
                  <PosterArt s={x} className="aspect-[2/3] rounded-md ring-1 ring-white/10" showTitle={false} />
                  <p className="mt-1 truncate text-[11px]">{x.title}</p>
                </Link>
              ))}
          </div>
        </div>
      </aside>

      {/* center vertical player */}
      <div className="relative flex flex-1 items-center justify-center gap-5 py-4">
        <div className="relative h-full max-h-[calc(100vh-6rem)]" style={{ aspectRatio: "9 / 16" }}>
          <div ref={playerRef} className="group relative h-full w-full overflow-hidden rounded-2xl bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] ring-1 ring-white/10">
            {media ? (
              <video
                key={media.mp4}
                ref={videoRef}
                src={media.mp4}
                poster={media.thumb}
                muted={muted}
                playsInline
                preload="auto"
                className="h-full w-full object-cover"
                onTimeUpdate={(e) => {
                  const v = e.currentTarget
                  setCurrentTime(v.currentTime)
                  if (v.duration) setProgress((v.currentTime / v.duration) * 100)
                }}
                onEnded={() => setProgress(100)}
              />
            ) : (
              <PosterArt s={s} className="h-full w-full" showTitle={false} />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />

            {/* top bar */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
              <Button variant="ghost" size="icon" className="rounded-full bg-black/30 xl:hidden" onClick={() => navigate(-1)}>
                <ArrowLeft />
              </Button>
              <Badge variant="glass">
                EP {epNum} · {ep.duration}
              </Badge>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="rounded-full bg-black/30">
                  <Captions />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-full bg-black/30">
                  <Settings />
                </Button>
              </div>
            </div>

            {/* center play */}
            <button onClick={() => setPlaying((p) => !p)} className="absolute inset-0 flex items-center justify-center cursor-pointer">
              {!playing && (
                <span className="flex size-20 items-center justify-center rounded-full bg-black/50 backdrop-blur">
                  <Play className="size-9 fill-white text-white" />
                </span>
              )}
            </button>

            {/* bottom meta + controls */}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <Link to={`/series/${s.id}`} className="font-display text-3xl leading-none">
                {s.title}
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-white/80">
                Episode {epNum}: {ep.title} — {s.tagline} #shortdrama #{s.genre.toLowerCase()}
              </p>
              <div className="mt-3 flex items-center gap-3 text-xs text-white/80">
                <button onClick={() => setPlaying((p) => !p)} className="cursor-pointer">
                  {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                </button>
                <Slider value={[progress]} onValueChange={([v]) => seek(v)} className="flex-1" />
                <span>{media ? `${formatDuration(currentTime)} / ${ep.duration}` : ep.duration}</span>
                <button onClick={() => setMuted((m) => !m)} className="cursor-pointer" aria-label={muted ? "Unmute" : "Mute"}>
                  {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                </button>
                <button onClick={toggleFullscreen} className="cursor-pointer" aria-label="Fullscreen">
                  <Maximize className="size-4" />
                </button>
              </div>
            </div>

            {/* autoplay next toast */}
            {progress >= 100 && autoplay && epNum < s.episodes && (
              <div className="absolute inset-x-4 bottom-24 z-10 flex items-center justify-between rounded-xl border bg-card/95 p-3">
                <span className="text-sm">{media ? `Episode ${epNum + 1} starts in 3s` : `Up next: Episode ${epNum + 1}`}</span>
                <Button size="sm" onClick={() => goTo(epNum + 1)}>
                  <SkipForward /> Play now
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* right action rail */}
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-col gap-2">
            <Button variant="secondary" size="icon-lg" className="rounded-full" onClick={() => goTo(epNum - 1)} disabled={epNum === 1}>
              <ChevronUp className="size-6" />
            </Button>
            <Button variant="secondary" size="icon-lg" className="rounded-full" onClick={() => goTo(epNum + 1)}>
              <ChevronDown className="size-6" />
            </Button>
          </div>
          <ActionButton icon={<Heart className={cn("size-6", liked && "fill-primary text-primary")} />} label={compact(s.likes + (liked ? 1 : 0))} onClick={() => setLiked((v) => !v)} />
          <ActionButton icon={<MessageCircle className="size-6" />} label="48.2K" onClick={() => setCommentsOpen(true)} />
          <ActionButton icon={<Bookmark className={cn("size-6", saved && "fill-gold text-gold")} />} label={saved ? "Saved" : "Save"} onClick={() => setSaved((v) => !v)} />
          <ActionButton icon={<Share2 className="size-6" />} label="Share" />
          <ActionButton icon={<ListVideo className="size-6" />} label="Episodes" onClick={() => setDrawer(true)} />
        </div>
      </div>

      {/* Episode list drawer */}
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent className="w-[420px] sm:max-w-[420px]">
          <SheetHeader>
            <SheetTitle className="font-display text-3xl tracking-wide">{s.title}</SheetTitle>
            <SheetDescription>
              {s.episodes} episodes · {s.status}
            </SheetDescription>
          </SheetHeader>
          <div className="px-5">
            <EpisodeGrid eps={eps} current={epNum} seriesId={s.id} onPick={() => setDrawer(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Comments drawer */}
      <Sheet open={commentsOpen} onOpenChange={setCommentsOpen}>
        <SheetContent className="w-[420px] sm:max-w-[420px]">
          <SheetHeader>
            <SheetTitle>Comments · 48.2K</SheetTitle>
            <SheetDescription>
              Episode {epNum} of {s.title}
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-5">
            <div className="space-y-5">
              {comments.map((c) => (
                <div key={c.user} className="flex gap-3">
                  <div className="size-9 shrink-0 rounded-full bg-gradient-to-br from-primary to-amber-700" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">
                      @{c.user} · {c.time}
                    </p>
                    <p className="text-sm">{c.text}</p>
                  </div>
                  <span className="flex flex-col items-center text-xs text-muted-foreground">
                    <Heart className="size-4" />
                    {compact(c.likes)}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="border-t p-4">
            <div className="rounded-full border bg-white/5 px-4 py-2 text-sm text-muted-foreground">Add a comment…</div>
          </div>
        </SheetContent>
      </Sheet>

    </div>
  )
}

function ActionButton({ icon, label, onClick }: { icon: ReactNode; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 cursor-pointer">
      <span className="flex size-12 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20">{icon}</span>
      <span className="text-xs font-medium text-white/80">{label}</span>
    </button>
  )
}

function EpisodeGrid({
  eps,
  current,
  seriesId,
  onPick,
}: {
  eps: ReturnType<typeof episodesFor>
  current: number
  seriesId: string
  onPick: () => void
}) {
  const list = eps
  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="grid grid-cols-5 gap-2 pr-3">
        {list.map((e) => (
          <Link
            key={e.number}
            to={`/watch/${seriesId}/${e.number}`}
            onClick={onPick}
            className={cn(
              "relative flex aspect-square flex-col items-center justify-center rounded-lg border text-sm font-semibold hover:border-primary",
              e.number === current ? "border-primary bg-primary text-white" : "bg-primary/10"
            )}
          >
            {e.number}
          </Link>
        ))}
      </div>
    </ScrollArea>
  )
}
