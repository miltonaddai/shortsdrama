import { useSyncExternalStore } from "react"

/**
 * Offline sandbox accounts. Everything lives in this browser's localStorage:
 * there is no server, no password and nothing leaves the device.
 */
export type Account = { username: string; createdAt: string }

const ACCOUNTS_KEY = "shortsdrama.accounts"
const SESSION_KEY = "shortsdrama.session"

export const USERNAME_RULE = "3–20 characters: letters, numbers, dots or underscores"
const USERNAME_RE = /^[A-Za-z0-9._]{3,20}$/

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const listeners = new Set<() => void>()
let snapshot: { accounts: Account[]; current: Account | null } = load()

function load() {
  const accounts = read<Account[]>(ACCOUNTS_KEY, [])
  const session = read<string | null>(SESSION_KEY, null)
  const current = accounts.find((a) => a.username === session) ?? null
  return { accounts, current }
}

function commit(accounts: Account[], session: string | null) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
  snapshot = load()
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === ACCOUNTS_KEY || e.key === SESSION_KEY) {
      snapshot = load()
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const find = (username: string) =>
  snapshot.accounts.find((a) => a.username.toLowerCase() === username.trim().toLowerCase())

/** Returns an error message, or null when the username is valid. */
export function validateUsername(username: string): string | null {
  const name = username.trim()
  if (!name) return "Enter a username."
  if (!USERNAME_RE.test(name)) return `Usernames are ${USERNAME_RULE}.`
  return null
}

export function createAccount(username: string): string | null {
  const error = validateUsername(username)
  if (error) return error
  if (find(username)) return "That username is already taken on this device."
  const account = { username: username.trim(), createdAt: new Date().toISOString() }
  commit([...snapshot.accounts, account], account.username)
  return null
}

export function signIn(username: string): string | null {
  const account = find(username)
  if (!account) return "No account with that username on this device."
  commit(snapshot.accounts, account.username)
  return null
}

export function signOut() {
  commit(snapshot.accounts, null)
}

export function deleteAccount(username: string) {
  commit(
    snapshot.accounts.filter((a) => a.username !== username),
    snapshot.current?.username === username ? null : snapshot.current?.username ?? null
  )
}

export function useAccounts() {
  return useSyncExternalStore(subscribe, () => snapshot)
}
