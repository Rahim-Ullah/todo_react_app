import { Link } from "react-router"
import TopNav from "@/components/navbar"

export default function NotFound() {
  return (
    <div className="min-h-svh w-full">
      <TopNav />
      <div className="flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground">404</h1>
          <p className="mt-2 text-muted-foreground">Page not found</p>
          <div className="mt-6">
            <Link to="/" className="text-primary underline">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
