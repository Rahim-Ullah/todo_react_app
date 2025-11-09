import { Link, useNavigate } from "react-router"
import { getCurrentUser, logoutUser } from "@/lib/auth"

export default function TopNav() {
  const nav = useNavigate()
  const user = getCurrentUser()

  function doLogout() {
    logoutUser()
    nav('/login')
  }

  return (
    <header className="w-full border-b bg-card/50 backdrop-blur-sm">
      <nav className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="font-bold text-lg text-foreground">TodoPro</Link>
        <div className="flex gap-3 ml-6">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Dashboard</Link>
          <Link to="/todos" className="text-sm text-muted-foreground hover:text-foreground">Todos</Link>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <div className="text-sm text-muted-foreground">{user.name}</div>
              <button onClick={doLogout} className="text-sm text-accent">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Sign in</Link>
              <Link to="/signup" className="text-sm text-primary hover:underline">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
