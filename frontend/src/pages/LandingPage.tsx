import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  Bookmark,
  Crown,
  Heart,
  ListVideo,
  MessageCircle,
  MonitorSmartphone,
  Play,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react"
import { formatDuration, originals, totalOriginalEpisodes } from "@/data/media"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn, compact } from "@/lib/utils"
import { Logo } from "@/components/Logo"

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

const [sintel, tears] = originals

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        scrolled ? "border-b bg-background/85 backdrop-blur" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-6">
        <Logo bar />
        <nav className="hidden items-center gap-6 text-sm text-white/75 md:flex">
          <a href="#originals" className="hover:text-white">Originals</a>
          <a href="#episodes" className="hover:text-white">Episodes</a>
          <a href="#how" className="hover:text-white">How it works</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
            <Link to="/home">Browse</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to={`/watch/${sintel.id}/1`}>
              <Play className="fill-current" /> Watch free
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}

/** A phone frame playing a real episode, with the app's watch UI drawn over it. */
function PhoneMock() {
  const [muted, setMuted] = useState(true)
  const ep = sintel.media!.episodes[0]
  return (
    <div className="relative mx-auto w-[260px] sm:w-[300px]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-primary/30 blur-3xl" />
      <div className="relative aspect-[9/19.5] rounded-[2.6rem] border border-white/15 bg-black p-2.5 shadow-[0_40px_120px_-30px_rgba(220,38,38,.55)]">
        <div className="relative h-full w-full overflow-hidden rounded-[2.1rem]">
          <video
            src={ep.mp4}
            poster={ep.thumb}
            autoPlay={!prefersReducedMotion()}
            muted={muted}
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85" />
          <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
          <div className="absolute inset-x-0 top-9 flex justify-center">
            <Badge variant="glass">EP 1 · {formatDuration(ep.duration)}</Badge>
          </div>
          <div className="absolute bottom-24 right-2.5 flex flex-col items-center gap-3.5 text-[10px] text-white/85">
            {[
              [Heart, compact(sintel.likes)],
              [MessageCircle, "48K"],
              [Bookmark, "Save"],
              [ListVideo, `${sintel.episodes} eps`],
            ].map(([Icon, label], i) => {
              const I = Icon as typeof Heart
              return (
                <span key={i} className="flex flex-col items-center gap-0.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                    <I className="size-4" />
                  </span>
                  {label as string}
                </span>
              )
            })}
          </div>
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="font-display text-3xl leading-none">{sintel.title}</p>
            <p className="mt-1 line-clamp-2 pr-10 text-xs text-white/75">{sintel.tagline}</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
            </div>
          </div>
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute preview" : "Mute preview"}
            className="absolute left-3 top-8 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/50 backdrop-blur"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  const bg = tears.media!.episodes[1]
  return (
    <section className="relative isolate min-h-[min(100svh,960px)] overflow-hidden pt-16">
      <video
        src={bg.mp4}
        poster={bg.thumb}
        autoPlay={!prefersReducedMotion()}
        muted
        loop
        playsInline
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-40 blur-sm"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/85 to-background/30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-transparent to-background/60" />

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <Badge variant="gold" className="mb-6">
            <Crown /> {originals.length} Originals · {totalOriginalEpisodes} episodes streaming now
          </Badge>
          <h1 className="font-display text-7xl leading-[0.88] sm:text-8xl xl:text-[8.5rem]">
            Drama that fits
            <br />
            in <span className="text-primary">a minute.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">
            Vertical episodes of about 75 seconds, each ending on a cliffhanger. Swipe to the next one, or binge the whole series on your lunch
            break. Every episode is free to watch.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="xl" asChild>
              <Link to={`/watch/${sintel.id}/1`}>
                <Play className="fill-current" /> Start watching free
              </Link>
            </Button>
            <Button size="xl" variant="secondary" className="bg-white/10 hover:bg-white/20" asChild>
              <Link to="/home">
                Browse the catalog <ArrowRight />
              </Link>
            </Button>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[
              ["~75s", "per episode"],
              ["9:16", "made for phones"],
              ["100%", "free to watch"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="font-display text-4xl text-white">{v}</dt>
                <dd className="text-xs uppercase tracking-widest text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <PhoneMock />
      </div>
    </section>
  )
}

/** Cover card that plays a muted preview of episode 1 on hover or keyboard focus. */
function OriginalCard({ s }: { s: (typeof originals)[number] }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)
  const m = s.media!
  const start = () => {
    setActive(true)
    if (!prefersReducedMotion()) ref.current?.play().catch(() => {})
  }
  const stop = () => {
    setActive(false)
    const v = ref.current
    if (v) {
      v.pause()
      v.currentTime = 0
    }
  }
  return (
    <Link
      to={`/series/${s.id}`}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
      className="group block"
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl ring-1 ring-white/10 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:ring-primary/80 group-hover:shadow-[0_24px_60px_-20px_rgba(220,38,38,.7)]">
        <img src={m.cover} alt={`${s.title} poster`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <video
          ref={ref}
          src={m.episodes[0].mp4}
          muted
          loop
          playsInline
          preload="none"
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-500", active ? "opacity-100" : "opacity-0")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge variant="gold" className="text-[10px]">
            <Crown /> ORIGINAL
          </Badge>
          {s.isNew && <Badge className="text-[10px]">NEW</Badge>}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60">
            {s.genre} · {s.episodes} episodes
          </p>
          <p className="mt-1 font-display text-4xl leading-[0.9]">{s.title}</p>
          <p className="mt-2 line-clamp-2 text-sm text-white/75">{s.tagline}</p>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
            <Play className="size-3.5 fill-current" /> View series
          </span>
        </div>
      </div>
    </Link>
  )
}

function Originals() {
  return (
    <section id="originals" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Now streaming</p>
          <h2 className="mt-2 font-display text-6xl">Shortsdrama Originals</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Hover over a poster to play a preview.</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/home">
            See the full catalog <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {originals.map((s) => (
          <OriginalCard key={s.id} s={s} />
        ))}
      </div>
    </section>
  )
}

function Episodes() {
  const [sel, setSel] = useState(0)
  const s = originals[sel]
  const m = s.media!
  return (
    <section id="episodes" className="scroll-mt-20 border-y bg-[#0d0d0d] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">One cliffhanger at a time</p>
            <h2 className="mt-2 font-display text-6xl">Pick up any episode</h2>
          </div>
          <div role="tablist" aria-label="Series" className="flex flex-wrap gap-2">
            {originals.map((o, i) => (
              <button
                key={o.id}
                role="tab"
                aria-selected={i === sel}
                onClick={() => setSel(i)}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  i === sel ? "border-primary bg-primary text-white" : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"
                )}
              >
                {o.title}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-6 flex snap-x gap-3 overflow-x-auto px-6 pb-4">
          {m.episodes.map((e) => {
            return (
              <Link
                key={e.thumb}
                to={`/watch/${s.id}/${e.number}`}
                className="group relative w-[150px] shrink-0 snap-start sm:w-[170px]"
              >
                <div className="relative aspect-[9/16] overflow-hidden rounded-xl ring-1 ring-white/10 transition-all group-hover:ring-primary">
                  <img src={e.thumb} alt={`${s.title} episode ${e.number}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
                  <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold backdrop-blur">
                    {formatDuration(e.duration)}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex size-11 items-center justify-center rounded-full bg-primary">
                      <Play className="size-4 fill-white text-white" />
                    </span>
                  </span>
                  <p className="absolute inset-x-0 bottom-0 p-2.5 font-display text-2xl leading-none">EP {e.number}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { icon: Smartphone, title: "Swipe in", body: "The feed learns what you finish and puts those series first. Every episode fills a phone screen." },
    { icon: Timer, title: "Binge in minutes", body: "About 75 seconds per episode. Autoplay moves you on to the next one, all the way to the finale." },
    { icon: Bookmark, title: "Save for later", body: "Add series to My List and pick up any episode from the episode list whenever you like." },
    { icon: MonitorSmartphone, title: "Continue anywhere", body: "Your place syncs across phone, tablet, TV and web, so you can carry on from where you stopped." },
  ]
  return (
    <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">How it works</p>
      <h2 className="mt-2 font-display text-6xl">Made for the next five minutes</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <div key={title} className="rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="size-5" />
              </span>
              <span className="font-display text-4xl text-white/10">0{i + 1}</span>
            </div>
            <h3 className="mt-5 font-display text-3xl">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function FinalCta() {
  const thumbs = originals.flatMap((s) => s.media!.episodes.slice(0, 3).map((e) => e.thumb))
  return (
    <section className="relative isolate overflow-hidden py-28">
      <div className="absolute inset-0 -z-10 flex -rotate-6 scale-125 gap-3 opacity-30" aria-hidden>
        {thumbs.map((t) => (
          <img key={t} src={t} alt="" loading="lazy" className="h-72 w-auto rounded-xl object-cover" />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/70 to-background" />
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="font-display text-7xl leading-[0.9] sm:text-8xl">
          Your next obsession
          <br />
          is <span className="text-primary">75 seconds</span> away.
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="xl" asChild>
            <Link to={`/watch/${sintel.id}/1`}>
              <Play className="fill-current" /> Watch episode 1 free
            </Link>
          </Button>
          <Button size="xl" variant="secondary" className="bg-white/10 hover:bg-white/20" asChild>
            <Link to="/for-you">Open the For You feed</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t bg-[#0d0d0d]">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Logo className="[&>span]:text-4xl" bar />
          <nav className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <Link to="/home" className="hover:text-foreground">Catalog</Link>
            <Link to="/creator" className="hover:text-foreground">Creator Studio</Link>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Privacy</a>
          </nav>
        </div>
        <div className="mt-8 border-t pt-6 text-xs text-muted-foreground">
          <p className="font-semibold text-white/70">Film credits</p>
          <p className="mt-1">
            The Originals are episodes cut from open movies by the{" "}
            <a href="https://www.blender.org/about/projects/" target="_blank" rel="noreferrer" className="underline hover:text-foreground">
              Blender Foundation
            </a>
            , cropped to 9:16 and re-encoded. They are used under Creative Commons Attribution licenses.
          </p>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2">
            {originals.map((s) => (
              <li key={s.id}>
                <span className="text-white/70">{s.media!.film}</span> — {s.media!.credit} ·{" "}
                <a href={s.media!.licenseUrl} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
                  {s.media!.license}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6">© 2026 Shortsdrama · UI mockup</p>
        </div>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <Hero />
      <Originals />
      <Episodes />
      <HowItWorks />
      <FinalCta />
      <Footer />
    </div>
  )
}
