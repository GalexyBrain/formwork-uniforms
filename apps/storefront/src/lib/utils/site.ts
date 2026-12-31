import { createIsomorphicFn } from "@tanstack/react-start"
import { getRequest } from "@tanstack/react-start/server"

export const STORE_NAME = "Formwork"

// The local preview can run on a different port from the configured public site.
const configuredUrl = () => {
  const url = import.meta.env.VITE_STOREFRONT_URL as string | undefined
  return import.meta.env.DEV || !url ? undefined : new URL(url).origin
}

export const getRequestOrigin = (request: Request): string => {
  const configured = configuredUrl()
  if (configured) return configured

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    .trim()
  if (forwardedHost) {
    const proto =
      request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || "https"
    return `${proto}://${forwardedHost}`
  }
  return new URL(request.url).origin
}

export const getSiteUrl = createIsomorphicFn()
  .server(() => getRequestOrigin(getRequest()))
  .client(() => configuredUrl() || window.location.origin)
