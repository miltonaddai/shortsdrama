import { Link } from "react-router-dom"
import { AccountDialog, UserAvatarLetter } from "@/components/AccountDialog"
import { deleteAccount, signOut, useAccounts } from "@/lib/account"
import { Bookmark, CheckCircle2, Download, History, Laptop, LogIn, LogOut, Monitor, Play, RefreshCw, Settings, Smartphone, Tablet, Trash2, Tv, UserRound } from "lucide-react"
import { continueWatching, devices, getSeries, series } from "@/data/mock"
import { PageHeader } from "@/components/layout/AppLayout"
import { PosterArt, PosterCard } from "@/components/Poster"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const deviceIcon = (d: string) => (d.includes("TV") ? Tv : d.includes("iPad") ? Tablet : d.includes("Web") ? Laptop : Smartphone)

export function ContinuePage() {
  return (
    <div className="pb-12">
      <PageHeader
        title="Continue Watching"
        subtitle="Your progress syncs across every device in under 2 seconds."
        actions={
          <Button variant="outline">
            <RefreshCw /> Sync now
          </Button>
        }
      />
      <div className="grid gap-6 px-6 lg:grid-cols-[1fr_320px] lg:px-10">
        <div className="space-y-3">
          {continueWatching.map((c) => {
            const s = getSeries(c.seriesId)
            const Icon = deviceIcon(c.device)
            return (
              <div key={c.seriesId} className="flex items-center gap-5 rounded-xl border bg-card p-3 pr-5">
                <Link to={`/watch/${s.id}/${c.episode}`} className="relative shrink-0">
                  <PosterArt s={s} className="h-32 w-[86px] rounded-lg" showTitle={false} />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary/90">
                      <Play className="size-4 fill-white" />
                    </span>
                  </span>
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/series/${s.id}`} className="font-display text-3xl leading-none hover:text-primary">
                    {s.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Episode {c.episode} of {s.episodes}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={c.progress} className="h-1.5 max-w-md" />
                    <span className="text-xs text-muted-foreground">{c.progress}%</span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" /> Last watched on {c.device} · {c.lastWatched}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild>
                    <Link to={`/watch/${s.id}/${c.episode}`}>Resume</Link>
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Cross-device sync</h3>
              <Badge variant="success">
                <CheckCircle2 /> Synced
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sync watch history</span>
              <Switch defaultChecked />
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sync My List</span>
              <Switch defaultChecked />
            </div>
            <div className="mt-4 space-y-3 border-t pt-4">
              {devices.map((d) => {
                const Icon = deviceIcon(d.name)
                return (
                  <div key={d.name} className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-white/5">
                      <Icon className="size-4" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.last}</p>
                    </div>
                    {d.current && <span className="size-2 rounded-full bg-success" />}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <Monitor className="size-6 text-primary" />
            <p className="mt-2 font-semibold">Start on TV, finish on phone</p>
            <p className="mt-1 text-sm text-muted-foreground">Playback position, subtitles and quality preferences follow your account.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function LibraryPage() {
  const { current } = useAccounts()
  const joined = current && new Date(current.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
  return (
    <div className="pb-12">
      <div className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-crimson-glow opacity-80" />
        <div className="relative flex flex-wrap items-center gap-6 px-6 py-8 lg:px-10">
          <Avatar className="size-20 ring-4 ring-white/10">
            <AvatarFallback className="bg-gradient-to-br from-primary to-amber-700">
              {current ? <UserAvatarLetter username={current.username} className="text-4xl" /> : <UserRound className="size-9" />}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="font-display text-5xl tracking-wide">{current ? current.username : "Guest viewer"}</h1>
            <p className="text-sm text-muted-foreground">
              {current ? `Sandbox account · joined ${joined} · saved in this browser only` : "Watching as a guest"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline">142 episodes watched this month</Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {current ? (
              <>
                <Button variant="outline" onClick={signOut}>
                  <LogOut /> Sign out
                </Button>
                <Button
                  variant="ghost"
                  className="text-muted-foreground hover:text-red-400"
                  onClick={() => {
                    if (confirm(`Delete the sandbox account "${current.username}" from this browser?`)) deleteAccount(current.username)
                  }}
                >
                  <Trash2 /> Delete account
                </Button>
              </>
            ) : (
              <>
                <AccountDialog>
                  <Button>
                    <UserRound /> Create account
                  </Button>
                </AccountDialog>
                <AccountDialog initialMode="signin">
                  <Button variant="outline">
                    <LogIn /> Sign in
                  </Button>
                </AccountDialog>
              </>
            )}
            <Button variant="outline" size="icon" aria-label="Settings">
              <Settings />
            </Button>
          </div>
        </div>
      </div>

      <div className="px-6 pt-6 lg:px-10">
        <Tabs defaultValue="list">
          <TabsList className="h-11">
            <TabsTrigger value="list">
              <Bookmark /> My List
            </TabsTrigger>
            <TabsTrigger value="history">
              <History /> History
            </TabsTrigger>
            <TabsTrigger value="downloads">
              <Download /> Downloads
            </TabsTrigger>
            <TabsTrigger value="liked">Liked</TabsTrigger>
          </TabsList>
          <TabsContent value="list" className="pt-6">
            <Grid items={series.slice(0, 12)} />
          </TabsContent>
          <TabsContent value="history" className="pt-6">
            <Grid items={series.slice(4, 20)} />
          </TabsContent>
          <TabsContent value="downloads" className="pt-6">
            <Grid items={series.slice(2, 6)} />
          </TabsContent>
          <TabsContent value="liked" className="pt-6">
            <Grid items={series.slice(8, 18)} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function Grid({ items }: { items: typeof series }) {
  return (
    <div className="grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
      {items.map((s) => (
        <PosterCard key={s.id} s={s} />
      ))}
    </div>
  )
}

export function BrowsePage() {
  return (
    <div className="pb-12">
      <PageHeader title="Trending & Genres" subtitle="Browse 50,000 series across 14 genres." />
      <div className="flex flex-wrap gap-2 px-6 pb-6 lg:px-10">
        {["All", "Romance", "Revenge", "Mafia", "Fantasy", "Rebirth", "Drama", "Thriller", "Historical", "Mystery", "Youth", "Comedy", "Action", "Family"].map((g, i) => (
          <button key={g} className={`rounded-full border px-4 py-1.5 text-sm cursor-pointer ${i === 0 ? "border-primary bg-primary" : "bg-card hover:border-primary/60"}`}>
            {g}
          </button>
        ))}
      </div>
      <div className="px-6 lg:px-10">
        <div className="grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
          {[...series, ...series.slice().reverse()].map((s, i) => (
            <PosterCard key={s.id + i} s={s} rank={i < 10 ? i + 1 : undefined} />
          ))}
        </div>
      </div>
    </div>
  )
}
