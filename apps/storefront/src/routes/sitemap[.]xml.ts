import { sdk } from "@/lib/utils/sdk"
import { getRequestOrigin } from "@/lib/utils/site"
import { createFileRoute } from "@tanstack/react-router"

const STATIC_PATHS = [
  "",
  "/store",
  "/about",
  "/our-story",
  "/faq",
  "/contact",
  "/shipping",
  "/returns",
  "/payments",
  "/privacy",
  "/terms",
]

const PAGE_SIZE = 200

async function listAll<T>(
  fetchPage: (offset: number) => Promise<{ items: T[]; count: number }>
): Promise<T[]> {
  const all: T[] = []
  let offset = 0
  for (;;) {
    const { items, count } = await fetchPage(offset)
    all.push(...items)
    offset += PAGE_SIZE
    if (offset >= count || items.length === 0) return all
  }
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = getRequestOrigin(request)

        const products = await listAll(async (offset) => {
          const res = await sdk.store.product.list({
            fields: "handle,updated_at,metadata",
            limit: PAGE_SIZE,
            offset,
          })
          return { items: res.products, count: res.count }
        })
        const entries: { loc: string; lastmod?: string }[] = []
        const base = origin
        for (const path of STATIC_PATHS) {
          entries.push({ loc: `${base}${path}` })
        }
        for (const product of products) {
          if (!product.handle || !product.metadata?.uniform) continue
          entries.push({
            loc: `${base}/products/${product.handle}`,
            lastmod: product.updated_at
              ? String(product.updated_at)
              : undefined,
          })
        }

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...entries.map(
            ({ loc, lastmod }) =>
              `<url><loc>${escapeXml(loc)}</loc>${
                lastmod
                  ? `<lastmod>${new Date(lastmod).toISOString()}</lastmod>`
                  : ""
              }</url>`
          ),
          `</urlset>`,
        ].join("\n")

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control":
              "public, max-age=3600, stale-while-revalidate=86400",
          },
        })
      },
    },
  },
})
