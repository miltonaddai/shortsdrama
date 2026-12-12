import { Activity, AlertTriangle, Database, Flame, Globe, HardDrive, Play, Rocket, Server, Shield, Users, Zap } from "lucide-react"
import { concurrencySeries, drmStatus, opsEvents, regionLoad, spikeSeries } from "@/data/mock"
import { PageHeader } from "@/components/layout/AppLayout"
import { AreaChart } from "@/components/Charts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { cn, compact } from "@/lib/utils"

export default function AdminPage() {
  const kpis = [
    { label: "Concurrent viewers", value: "8.6M", sub: "Capacity target 10M", pct: 86, icon: Users },
    { label: "Monthly active users", value: "100M", sub: "+4.2% MoM", pct: 100, icon: Activity },
    { label: "Video egress", value: "41.2 Tbps", sub: "Across 312 edge PoPs", pct: 64, icon: Globe },
    { label: "Playback start (p95)", value: "284 ms", sub: "Target < 300 ms first frame", pct: 95, icon: Zap },
  ]
  return (
    <div className="pb-12">
      <PageHeader
        title="Ops Console"
        subtitle="Live platform health: concurrency, CDN, DRM and load testing."
        actions={
          <>
            <Badge variant="success" className="h-8 px-3">
              <span className="size-2 animate-pulse rounded-full bg-success" /> All systems operational
            </Badge>
            <Button variant="outline">Last 24 hours</Button>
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
              <p className="mt-2 font-display text-5xl leading-none">{k.value}</p>
              <Progress value={k.pct} className="mt-3 h-1.5" />
              <p className="mt-2 text-xs text-muted-foreground">{k.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 px-6 xl:grid-cols-3 lg:px-10">
        <Card className="gap-3 py-5 xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between px-5">
            <div>
              <CardTitle className="font-display text-3xl tracking-wide">Concurrent viewers · 24h</CardTitle>
              <p className="text-xs text-muted-foreground">Millions of simultaneous streams · peak 9.9M at 20:00</p>
            </div>
            <div className="text-right">
              <p className="font-display text-4xl leading-none text-primary">8.6M</p>
              <p className="text-xs text-muted-foreground">of 10M target capacity</p>
            </div>
          </CardHeader>
          <CardContent className="px-5">
            <AreaChart data={concurrencySeries} />
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              {["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "23:00"].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* load test */}
        <Card className="gap-3 border-gold/30 py-5">
          <CardHeader className="px-5">
            <div className="flex items-center gap-2">
              <Flame className="size-5 text-gold" />
              <CardTitle className="font-display text-3xl tracking-wide">Load-test · Finale spike</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Simulated 5M viewers joining within 90s of a hit finale dropping</p>
          </CardHeader>
          <CardContent className="px-5">
            <AreaChart data={spikeSeries} color="#f59e0b" marker={{ index: 7, label: "Finale drop" }} className="h-36" />
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {[
                ["Peak simulated", "5.1M viewers"],
                ["Ramp time", "90 seconds"],
                ["Error rate", "0.04%"],
                ["p95 first frame", "412 ms"],
                ["Origin shield hits", "98.1%"],
                ["Result", "PASS"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white/5 p-2">
                  <p className="text-muted-foreground">{k}</p>
                  <p className={cn("font-semibold", v === "PASS" && "text-success")}>{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 rounded-lg border p-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Pre-warm CDN before drop</span>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span>Queue lobby for overflow</span>
                <Switch defaultChecked />
              </div>
            </div>
            <Button variant="gold" className="mt-4 w-full">
              <Rocket /> Run 5M spike test
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 px-6 xl:grid-cols-2 lg:px-10">
        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <div className="flex items-center gap-2">
              <Shield className="size-5 text-primary" />
              <CardTitle className="font-display text-3xl tracking-wide">DRM & content protection</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 px-5">
            {drmStatus.map((d) => (
              <div key={d.name} className="flex items-center gap-4 rounded-lg border bg-white/[0.02] p-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Shield className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{d.name}</p>
                  <p className="text-xs text-muted-foreground">{d.platform}</p>
                </div>
                <div className="hidden text-right text-xs sm:block">
                  <p className="text-muted-foreground">Licenses</p>
                  <p>{d.licenses}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-muted-foreground">Success</p>
                  <p>{d.success}%</p>
                </div>
                <Badge variant="success">{d.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <div className="flex items-center gap-2">
              <Server className="size-5 text-primary" />
              <CardTitle className="font-display text-3xl tracking-wide">CDN by region</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="px-5">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2">Region</th>
                  <th className="py-2">Viewers</th>
                  <th className="py-2">Latency</th>
                  <th className="py-2">Cache hit</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {regionLoad.map((r) => (
                  <tr key={r.region} className="border-b last:border-0">
                    <td className="py-3">{r.region}</td>
                    <td className="py-3">{compact(r.viewers)}</td>
                    <td className={cn("py-3", r.latency > 80 && "text-gold")}>{r.latency} ms</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Progress value={r.cacheHit} className="h-1.5 w-16" indicatorClassName={r.cacheHit < 92 ? "bg-gold" : "bg-success"} />
                        {r.cacheHit}%
                      </div>
                    </td>
                    <td className="py-3">
                      <Badge variant={r.cdn === "Healthy" ? "success" : "goldOutline"}>{r.cdn}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 px-6 xl:grid-cols-[2fr_1fr] lg:px-10">
        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <CardTitle className="font-display text-3xl tracking-wide">Event log</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 px-5">
            {opsEvents.map((e) => (
              <div key={e.time + e.text} className="flex items-start gap-3 rounded-lg px-2 py-2 text-sm hover:bg-white/[0.03]">
                <span className="font-mono text-xs text-muted-foreground">{e.time}</span>
                {e.level === "error" ? (
                  <AlertTriangle className="mt-0.5 size-4 text-primary" />
                ) : e.level === "warn" ? (
                  <AlertTriangle className="mt-0.5 size-4 text-gold" />
                ) : (
                  <Play className="mt-0.5 size-4 text-success" />
                )}
                <span>{e.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="gap-3 py-5">
          <CardHeader className="px-5">
            <CardTitle className="font-display text-3xl tracking-wide">Catalog & storage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5">
            {[
              { icon: Database, k: "Series in catalog", v: "50,000" },
              { icon: HardDrive, k: "Episodes", v: "2,000,000" },
              { icon: HardDrive, k: "Encoded storage", v: "18.4 PB" },
              { icon: Server, k: "Transcode pipeline", v: "9,700 eps/hr" },
            ].map(({ icon: Icon, k, v }) => (
              <div key={k} className="flex items-center gap-3 rounded-lg bg-white/[0.03] p-3">
                <Icon className="size-4 text-muted-foreground" />
                <span className="flex-1 text-sm text-muted-foreground">{k}</span>
                <span className="font-display text-2xl leading-none">{v}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
