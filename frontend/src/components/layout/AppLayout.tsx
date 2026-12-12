import type { ReactNode } from "react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import {
  Bell,
  Clapperboard,
  Coins,
  Crown,
  Flame,
  Home,
  Library,
  Search,
  Sparkles,
  Upload,
  Activity,
  History,
  UserRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/Logo"
import { AccountDialog, UserAvatarLetter } from "@/components/AccountDialog"
import { useAccounts } from "@/lib/account"

const nav = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/for-you", label: "For You", icon: Sparkles },
  { to: "/browse", label: "Trending", icon: Flame },
  { to: "/continue", label: "Continue Watching", icon: History },
  { to: "/library", label: "My Library", icon: Library },
]

const studio = [
  { to: "/creator", label: "Creator Studio", icon: Upload },
  { to: "/admin", label: "Ops Console", icon: Activity },
]

function SideItem({ to, label, icon: Icon }: { to: string; label: string; icon: typeof Home }) {
  return (
    <NavLink
      to={to}
      end={to === "/home"}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground",
          isActive && "bg-primary/15 text-foreground"
        )
      }
    >
      <Icon className="size-[18px]" />
      {label}
    </NavLink>
  )
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const { current } = useAccounts()
  const immersive = pathname.startsWith("/watch") || pathname.startsWith("/for-you")
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-[#0d0d0d] lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo to="/home" />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">Discover</p>
          {nav.map((n) => (
            <SideItem key={n.to} {...n} />
          ))}
          <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">Studio</p>
          {studio.map((n) => (
            <SideItem key={n.to} {...n} />
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-30 flex h-16 shrink-0 items-center gap-4 border-b bg-background/80 px-6 backdrop-blur">
          <Logo to="/home" className="lg:hidden" />
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search 50,000 series, actors, genres…" className="h-10 rounded-full pl-9" />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative rounded-full">
              <Bell />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
            </Button>
            {current ? (
              <NavLink to="/library" className="flex items-center gap-2 rounded-full pr-1 text-sm font-medium" title={`Signed in as ${current.username}`}>
                <span className="hidden max-w-32 truncate sm:inline">{current.username}</span>
                <Avatar className="size-9 ring-2 ring-white/10">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-amber-700" aria-label="Your profile">
                    <UserAvatarLetter username={current.username} className="text-lg" />
                  </AvatarFallback>
                </Avatar>
              </NavLink>
            ) : (
              <AccountDialog>
                <Button size="sm" className="rounded-full">
                  <UserRound /> Sign up
                </Button>
              </AccountDialog>
            )}
          </div>
        </header>
        <main className={cn("min-h-0 flex-1", immersive ? "overflow-hidden" : "overflow-y-auto")}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 px-6 pb-6 pt-8 lg:px-10">
      <div>
        <h1 className="font-display text-5xl tracking-wide">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  )
}

