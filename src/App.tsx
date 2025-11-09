// import { useState } from 'react'

// import { Sign } from "crypto"
// import LoginPage from "./pages/login-page"
// import SignupPage from "./pages/signup-page"

import { Button } from "@/components/ui/button"
import { Link, useNavigate } from "react-router"
import { getCurrentUser, logoutUser } from "@/lib/auth"
import { useEffect, useState } from "react"
import TopNav from "@/components/navbar"

function App() {
  const nav = useNavigate()
  const [user, setUser] = useState(() => getCurrentUser())
  const [stats, setStats] = useState({ total: 0, done: 0 })
  const [quote, setQuote] = useState<{ content: string; author?: string } | null>(null)

  function doLogout() {
    logoutUser()
    setUser(null)
    setStats({ total: 0, done: 0 })
    nav('/login')
  }

  useEffect(() => {
    // compute todo stats for current user
    function refresh() {
      const u = getCurrentUser()
      const key = u?.email ? `todos:${u.email}` : 'todos'
      try {
        const raw = localStorage.getItem(key)
        const list = raw ? JSON.parse(raw) as Array<{ completed?: boolean }> : []
        const done = list.filter((t) => !!t.completed).length
        setStats({ total: list.length, done })
        setUser(u)
      } catch {
        setStats({ total: 0, done: 0 })
      }
    }

    refresh()

    // listen for storage changes (other tabs or auth changes)
    function onStorage() {
      refresh()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  async function fetchQuote() {
    try {
      const res = await fetch('https://api.quotable.io/random')
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setQuote({ content: data.content, author: data.author })
    } catch {
      setQuote({ content: 'Keep going — small steps every day.', author: 'TodoPro' })
    }
  }

  useEffect(() => { fetchQuote() }, [])

  const remaining = Math.max(0, stats.total - stats.done)
  const percent = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100)

  return (
    <div className="App">
      <TopNav />
      <main className="p-6">
      <div className="max-w-4xl mx-auto rounded-xl bg-card px-8 py-10 shadow-md">
        <div className="flex items-start gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">Build momentum. Ship tasks.</h1>
            <p className="mt-3 text-muted-foreground">Small habits compound — add daily tasks, finish them, and watch progress grow. This dashboard gives a quick snapshot of your current focus.</p>

            <div className="mt-6 flex items-center gap-4">
              <div className="rounded-lg bg-primary/10 px-4 py-3">
                <div className="text-sm text-muted-foreground">Completed</div>
                <div className="text-2xl font-semibold text-primary">{stats.done}</div>
              </div>
              <div className="rounded-lg bg-accent/10 px-4 py-3">
                <div className="text-sm text-muted-foreground">Remaining</div>
                <div className="text-2xl font-semibold text-accent">{remaining}</div>
              </div>
              <div className="rounded-lg bg-secondary px-4 py-3">
                <div className="text-sm text-muted-foreground">Total</div>
                <div className="text-2xl font-semibold">{stats.total}</div>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-2 w-full rounded bg-muted">
                <div className="h-2 rounded bg-primary" style={{ width: `${percent}%` }} />
              </div>
              <div className="text-sm text-muted-foreground mt-1">{percent}% complete</div>
            </div>

            {quote && (
              <div className="mt-6 rounded-md border p-4 bg-background/50">
                <div className="italic text-muted-foreground">“{quote.content}”</div>
                <div className="mt-2 text-sm text-muted-foreground">— {quote.author}</div>
                <div className="mt-3">
                  <Button onClick={fetchQuote} variant="ghost">New quote</Button>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <Button asChild className="shadow-lg">
                <Link to="/todos">{user ? 'Open App' : 'Open Todos'}</Link>
              </Button>
            </div>
          </div>

          <div className="w-56 hidden md:block">
            <div className="rounded-lg border p-4">
              <h3 className="text-sm font-medium">Focus tip</h3>
              <p className="mt-2 text-sm text-muted-foreground">If a task takes less than 5 minutes, do it now. Otherwise, schedule it and protect time to focus.</p>

              <h3 className="mt-4 text-sm font-medium">Motivation</h3>
              <p className="mt-2 text-sm text-muted-foreground">Consistency beats intensity. Clear one small item today.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">Signed in as</div>
              <div className="font-semibold">{user.name}</div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Not signed in — your todos are saved locally until you sign up.</div>
          )}

          {user ? (
            <div>
              <Button variant="outline" onClick={doLogout}>Logout</Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button asChild variant="ghost"><Link to="/login">Sign in</Link></Button>
              <Button asChild variant="outline"><Link to="/signup">Sign up</Link></Button>
            </div>
          )}
        </div>
      </div>
      </main>
    </div>
  )
}

export default App
