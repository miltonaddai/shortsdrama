import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

/*
 * Shortsdrama wordmark.
 * The "O" in SHORTS is a vertical 9:16 phone screen with a play button in it, drawn to Bebas Neue's
 * proportions (cap height 0.7em, stem about 0.085em), so it reads as a letter and as the product.
 * The optional bar under the name is a progress bar stopped mid-episode: the cliffhanger.
 */

/** The screen-"O". Sits on the text baseline and is exactly cap-height tall. */
export function ScreenO({ className, play = "#dc2626" }: { className?: string; play?: string }) {
  return (
    <svg
      viewBox="0 0 40 70"
      aria-hidden
      className={cn("inline-block", className)}
      style={{ height: "0.7em", width: "0.4em", margin: "0 0.035em", verticalAlign: "baseline", overflow: "visible" }}
    >
      <rect x="4.25" y="4.25" width="31.5" height="61.5" rx="9.5" fill="none" stroke="currentColor" strokeWidth="8.5" />
      <path d="M15.5 24.5 L28.5 35 L15.5 45.5 Z" fill={play} stroke={play} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark({ className, bar = false }: { className?: string; bar?: boolean }) {
  return (
    <span className={cn("relative inline-block font-display leading-none tracking-wider", className)}>
      <span className="sr-only">Shortsdrama</span>
      <span aria-hidden className="whitespace-nowrap">
        <span className="text-foreground">
          SH
          <ScreenO />
          RTS
        </span>
        <span className="text-primary">DRAMA</span>
      </span>
      {bar && (
        <span aria-hidden className="absolute inset-x-[0.04em] bottom-[0.04em] block h-[0.07em] rounded-full bg-white/15">
          <span className="absolute inset-y-0 left-0 w-[62%] rounded-full bg-primary" />
          <span className="absolute left-[62%] top-1/2 size-[0.18em] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0.3em_rgba(220,38,38,.9)]" />
        </span>
      )}
    </span>
  )
}

/** Square app mark (favicon, avatars): a tilted screen-O on a red tile. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" fill="#dc2626" />
      <g transform="rotate(-8 16 16)">
        <rect x="10.25" y="5.25" width="11.5" height="21.5" rx="3.6" fill="none" stroke="#fafafa" strokeWidth="2.5" />
        <path d="M14.2 12.3 L19 16 L14.2 19.7 Z" fill="#fafafa" stroke="#fafafa" strokeWidth="1" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

export function Logo({ to = "/", className, bar }: { to?: string; className?: string; bar?: boolean }) {
  return (
    <Link to={to} aria-label="Shortsdrama home" className={cn("inline-flex items-center", className)}>
      <Wordmark className="text-[1.75rem]" bar={bar} />
    </Link>
  )
}
