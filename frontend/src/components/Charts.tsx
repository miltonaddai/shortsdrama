import { cn } from "@/lib/utils"

export function BarChart({ data, max, highlightAbove, className, labels }: { data: number[]; max?: number; highlightAbove?: number; className?: string; labels?: string[] }) {
  const m = max ?? Math.max(...data) * 1.1
  return (
    <div className={cn("flex h-48 items-end gap-1.5", className)}>
      {data.map((v, i) => (
        <div key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
          <div
            className={cn("w-full rounded-t transition-all", highlightAbove !== undefined && v >= highlightAbove ? "bg-gold" : "bg-primary/80 group-hover:bg-primary")}
            style={{ height: `${(v / m) * 100}%` }}
            title={String(v)}
          />
          {labels && <span className="text-[9px] text-muted-foreground">{labels[i]}</span>}
        </div>
      ))}
    </div>
  )
}

export function AreaChart({ data, className, color = "#dc2626", marker }: { data: number[]; className?: string; color?: string; marker?: { index: number; label: string } }) {
  const w = 600
  const h = 200
  const max = Math.max(...data) * 1.15
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - (v / max) * h])
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const area = `${line} L${w},${h} L0,${h} Z`
  const id = `grad-${color.replace("#", "")}`
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cn("h-48 w-full", className)}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} stroke="#262626" strokeDasharray="4 6" />
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      {marker && (
        <>
          <line x1={pts[marker.index][0]} x2={pts[marker.index][0]} y1="0" y2={h} stroke="#f59e0b" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          <circle cx={pts[marker.index][0]} cy={pts[marker.index][1]} r="5" fill="#f59e0b" />
        </>
      )}
    </svg>
  )
}
