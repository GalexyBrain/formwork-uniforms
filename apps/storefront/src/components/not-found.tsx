import { Button } from "@/components/ui/button"
import { Link, useLocation } from "@tanstack/react-router"

const NotFound = () => {
  const location = useLocation()

  return (
    <div className="order-page">
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center">
        <div className="max-w-2xl space-y-6">
          {/* Large 404 */}
          <p className="text-accent text-lg font-bold">404</p>

          {/* Main message */}
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-zinc-900">Page not found</h1>

            <p className="text-zinc-600">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          {/* Current path */}
          <div className="px-4 py-2 bg-zinc-50 font-mono text-sm text-zinc-600">
            {location.pathname}
          </div>

          {/* Action button */}
          <Link to="/">
            <Button className="px-6 py-3" variant="primary">
              Go home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
