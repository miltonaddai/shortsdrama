import { AlertTriangle, CheckCircle2, Clock, Cpu, FileVideo, Gauge, Loader2, Pause, Upload, UploadCloud, Zap } from "lucide-react"
import { creatorSeries, getSeries, pipelineHourly, uploadQueue, type UploadItem } from "@/data/mock"
import { PageHeader } from "@/components/layout/AppLayout"
import { PosterArt } from "@/components/Poster"
import { BarChart } from "@/components/Charts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn, compact } from "@/lib/utils"

const statusStyle: Record<UploadItem["status"], string> = {
  Uploading: "text-sky-400 border-sky-400/40 bg-sky-400/10",
  Queued: "text-muted-foreground border-border bg-white/5",
  Transcoding: "text-gold border-gold/40 bg-gold/10",
  "DRM packaging": "text-amber-300 border-amber-300/40 bg-amber-300/10",
  Published: "text-success border-success/40 bg-success/10",
  Failed: "text-primary border-primary/40 bg-primary/10",
}

function StatusIcon({ s }: { s: UploadItem["status"] }) {
  if (s === "Published") return <CheckCircle2 className="size-3" />
  if (s === "Failed") return <AlertTriangle className="size-3" />
  if (s === "Queued") return <Clock className="size-3" />
  return <Loader2 className="size-3 animate-spin" />
}

export default function CreatorPage() {
  const kpis = [
    { label: "Pipeline throughput", value: "9,700", unit: "episodes / hr", target: "Target 10,000", icon: Zap },
    { label: "Episodes published today", value: "186,420", unit: "", target: "+12% vs yesterday", icon: FileVideo },
    { label: "Median transcode time", value: "48s", unit: "per 2-min episode", target: "5-rendition HLS ladder", icon: Gauge },
    { label: "Active transcode workers", value: "1,240", unit: "GPU nodes", target: "Autoscaling 800–2,000", icon: Cpu },
  ]
  return (
    <div className="pb-12">
      <PageHeader
        title="Creator Studio"
        subtitle="Upload, transcode and publish vertical episodes at scale."
        actions={
          <>
            <Button variant="outline">Bulk import (CSV)</Button>
            <Button>
              <Upload /> Upload episodes
            </Button>
          </>
        }
      />

      <div className="grid gap-4 px-6 sm:grid-cols-2 xl:grid-cols-4 lg:px-10">
        {kpis.map(({ icon: Icon, ...k }) => (
          <Card key={k.label} className="gap-2 py-5">
            <CardContent className="px-5">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {k.label}
                <Icon className="size-4 text-primary" />
              </div>
              <p className="mt-2 font-display text-5xl leading-none">
                {k.value} <span className="font-sans text-sm text-muted-foreground">{k.unit}</span>
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{k.target}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 px-6 lg:grid-cols-[1fr_360px] lg:px-10">
        <div className="space-y-6">
          {/* dropzone */}
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-card/60 px-6 py-10 text-center transition-colors hover:border-primary/60">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <UploadCloud className="size-7" />
            </span>
            <p className="mt-4 font-display text-3xl tracking-wide">Drag & drop episode masters</p>
            <p className="mt-1 text-sm text-muted-foreground">MP4, MOV, MXF · 9:16 vertical · up to 8 GB per file · up to 500 files per batch</p>
            <div className="mt-4 flex gap-2">
              <Button>Select files</Button>
              <Button variant="outline">Select folder</Button>
            </div>
          </div>

          {/* queue */}
          <Card className="gap-4 py-5">
            <CardHeader className="flex-row items-center justify-between px-5">
              <CardTitle className="font-display text-3xl tracking-wide">Upload queue</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Pause /> Pause all
                </Button>
                <Button variant="outline" size="sm">
                  Retry failed
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-5">
              <Tabs defaultValue="all">
                <TabsList>
                  <TabsTrigger value="all">All (9)</TabsTrigger>
                  <TabsTrigger value="active">Active (5)</TabsTrigger>
                  <TabsTrigger value="done">Published (2)</TabsTrigger>
                  <TabsTrigger value="failed">Failed (1)</TabsTrigger>
                </TabsList>
                <TabsContent value="all" className="pt-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                        <tr className="border-b">
                          <th className="py-2 pr-4">File</th>
                          <th className="py-2 pr-4">Series / Ep</th>
                          <th className="py-2 pr-4">Size</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="w-48 py-2 pr-4">Progress</th>
                          <th className="py-2">Renditions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {uploadQueue.map((u) => (
                          <tr key={u.id} className="border-b last:border-0">
                            <td className="py-3 pr-4">
                              <span className="flex items-center gap-2">
                                <FileVideo className="size-4 text-muted-foreground" />
                                <span className="font-mono text-xs">{u.file}</span>
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <span className="block max-w-[220px] truncate">{u.series}</span>
                              <span className="text-xs text-muted-foreground">Episode {u.episode}</span>
                            </td>
                            <td className="py-3 pr-4 text-muted-foreground">{u.size}</td>
                            <td className="py-3 pr-4">
                              <span className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold", statusStyle[u.status])}>
                                <StatusIcon s={u.status} /> {u.status}
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-2">
                                <Progress value={u.progress} className="h-1.5" indicatorClassName={u.status === "Failed" ? "bg-primary" : u.status === "Published" ? "bg-success" : undefined} />
                                <span className="w-9 text-right text-xs text-muted-foreground">{u.progress}%</span>
                              </div>
                            </td>
                            <td className="py-3 text-xs text-muted-foreground">{u.renditions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* my series */}
          <Card className="gap-4 py-5">
            <CardHeader className="px-5">
              <CardTitle className="font-display text-3xl tracking-wide">My series</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 px-5 md:grid-cols-2">
              {creatorSeries.map((c) => {
                const s = getSeries(c.id)
                return (
                  <div key={c.id} className="flex gap-4 rounded-xl border bg-white/[0.02] p-3">
                    <PosterArt s={s} className="h-24 w-16 shrink-0 rounded-md" showTitle={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold">{s.title}</p>
                        <Badge variant={c.status === "Live" ? "success" : "goldOutline"}>{c.status}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {c.published}/{c.episodes} episodes published · {compact(c.views)} views
                      </p>
                      <Progress value={(c.published / c.episodes) * 100} className="mt-2 h-1.5" />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardTitle className="font-display text-3xl tracking-wide">Pipeline · last 24h</CardTitle>
              <p className="text-xs text-muted-foreground">Episodes transcoded per hour · gold = ≥ 10,000/hr target</p>
            </CardHeader>
            <CardContent className="px-5">
              <BarChart data={pipelineHourly} max={12000} highlightAbove={10000} />
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-muted-foreground">Peak</p>
                  <p className="font-semibold">10,500/hr</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-muted-foreground">Queue depth</p>
                  <p className="font-semibold">3,812</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-muted-foreground">Failure rate</p>
                  <p className="font-semibold">0.21%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardTitle className="font-display text-3xl tracking-wide">Processing stages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5">
              {[
                { stage: "Ingest & virus scan", n: 412, pct: 30 },
                { stage: "Transcode (HLS ladder)", n: 1280, pct: 70 },
                { stage: "DRM packaging (CENC)", n: 366, pct: 25 },
                { stage: "Forensic watermark", n: 210, pct: 15 },
                { stage: "CDN pre-warm", n: 98, pct: 8 },
              ].map((s) => (
                <div key={s.stage}>
                  <div className="flex justify-between text-sm">
                    <span>{s.stage}</span>
                    <span className="text-muted-foreground">{s.n.toLocaleString()} in flight</span>
                  </div>
                  <Progress value={s.pct} className="mt-1 h-1.5" indicatorClassName="bg-gold" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardTitle className="font-display text-3xl tracking-wide">Episode settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 px-5 text-sm">
              {[
                ["Subtitles", "Auto (EN, ES, PT, ID)"],
                ["Release schedule", "5 episodes / day"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
