import { useState, type FormEvent, type ReactNode } from "react"
import { UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { USERNAME_RULE, createAccount, signIn, useAccounts } from "@/lib/account"
import { cn } from "@/lib/utils"

type Mode = "create" | "signin"

export function AccountDialog({ children, initialMode = "create" }: { children: ReactNode; initialMode?: Mode }) {
  const { accounts } = useAccounts()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>(initialMode)
  const [username, setUsername] = useState("")
  const [error, setError] = useState<string | null>(null)

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      setMode(initialMode === "signin" && accounts.length === 0 ? "create" : initialMode)
      setUsername("")
      setError(null)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err = mode === "create" ? createAccount(username) : signIn(username)
    if (err) setError(err)
    else setOpen(false)
  }

  const switchMode = (m: Mode) => {
    setMode(m)
    setError(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal tracking-wide">
            {mode === "create" ? "Create your account" : "Sign in"}
          </DialogTitle>
          <DialogDescription>
            Offline sandbox: your account is just a username, saved in this browser only. No email, no password,
            nothing sent to a server.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 rounded-lg bg-white/5 p-1 text-sm">
          {(["create", "signin"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={cn(
                "rounded-md py-1.5 font-medium text-muted-foreground transition-colors",
                mode === m && "bg-white/10 text-foreground"
              )}
            >
              {m === "create" ? "Create account" : "Sign in"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="grid gap-3">
          <label className="grid gap-1.5 text-sm font-medium">
            Username
            <Input
              autoFocus
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setError(null)
              }}
              placeholder="e.g. night_owl"
              maxLength={20}
              autoComplete="off"
              aria-invalid={!!error}
              className="h-11"
            />
          </label>
          <p className={cn("text-xs", error ? "text-red-400" : "text-muted-foreground")} role={error ? "alert" : undefined}>
            {error ?? USERNAME_RULE}
          </p>

          {mode === "signin" && accounts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {accounts.map((a) => (
                <button
                  key={a.username}
                  type="button"
                  onClick={() => {
                    setUsername(a.username)
                    setError(null)
                  }}
                  className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground hover:bg-white/5 hover:text-foreground"
                >
                  <UserRound className="size-3.5" />
                  {a.username}
                </button>
              ))}
            </div>
          )}

          <Button type="submit" className="mt-1 h-11">
            {mode === "create" ? "Create account" : "Sign in"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function UserAvatarLetter({ username, className }: { username: string; className?: string }) {
  return <span className={cn("font-display uppercase leading-none", className)}>{username[0]}</span>
}
