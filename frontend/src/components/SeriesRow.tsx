import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { Series } from "@/data/mock"
import { PosterCard } from "@/components/Poster"
import { Button } from "@/components/ui/button"

export function SeriesRow({
  title,
  subtitle,
  items,
  ranked,
  progressFor,
}: {
  title: string
  subtitle?: string
  items: Series[]
  ranked?: boolean
  progressFor?: (s: Series, i: number) => { progress: number; episode: number } | undefined
}) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" })
  return (
    <section className="group/row relative">
      <div className="mb-3 flex items-end justify-between px-6 lg:px-10">
        <div>
          <h2 className="font-display text-3xl tracking-wide">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button className="mr-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer">See all</button>
          <Button variant="secondary" size="icon" className="size-8 rounded-full" onClick={() => scroll(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="secondary" size="icon" className="size-8 rounded-full" onClick={() => scroll(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar flex gap-4 overflow-x-auto px-6 pb-4 pt-1 lg:px-10">
        {items.map((s, i) => {
          const p = progressFor?.(s, i)
          return (
            <PosterCard
              key={s.id + i}
              s={s}
              rank={ranked ? i + 1 : undefined}
              progress={p?.progress}
              episode={p?.episode}
              to={p ? `/watch/${s.id}/${p.episode}` : undefined}
              className={ranked ? "w-[200px] pl-9 xl:w-[220px]" : "w-[170px] xl:w-[190px]"}
            />
          )
        })}
      </div>
    </section>
  )
}
