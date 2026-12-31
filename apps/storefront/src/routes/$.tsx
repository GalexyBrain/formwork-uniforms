import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
// Keep bookmarked country links and payment returns on their original page.
export const Route = createFileRoute("/$")({
  beforeLoad: ({ location }) => {
    const match = location.pathname.match(/^\/[a-z]{2}(\/.*)?$/i)
    if (!match) throw notFound()
    const path = match[1] || "/"
    if (path.startsWith("//") || path.includes("\\")) throw notFound()
    throw redirect({
      href:
        path + location.searchStr + (location.hash ? "#" + location.hash : ""),
      statusCode: 308,
      replace: true,
    })
  },
})
