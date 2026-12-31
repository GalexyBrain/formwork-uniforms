import { renderProductMarkdown } from "@/lib/utils/product-markdown"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/products/{$handle}.md")({
  server: {
    handlers: {
      GET: ({ request, params }) =>
        renderProductMarkdown(request, "in", params.handle),
    },
  },
})
