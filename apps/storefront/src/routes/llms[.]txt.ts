import { getRequestOrigin, STORE_NAME } from "@/lib/utils/site"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = getRequestOrigin(request)

        const base = origin
        const body = `# ${STORE_NAME}

Uniforms with optional chest embroidery, available for delivery in India. Prices are in Indian rupees (INR).

## Shop
- [Uniforms](${base}/store)
- [Ordering guide](${base}/faq)
- [Cart](${base}/cart)

## Policies
- [Shipping information](${base}/shipping)
- [Return policy](${base}/returns)
- [Payments](${base}/payments)
- [Terms of service](${base}/terms)
- [Privacy policy](${base}/privacy)
- [Contact](${base}/contact)
- [FAQ](${base}/faq)

## For agents
- [Sitemap](${origin}/sitemap.xml)
`

        return new Response(body, {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        })
      },
    },
  },
})
