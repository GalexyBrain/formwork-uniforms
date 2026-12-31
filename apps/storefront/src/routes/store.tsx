import {
  homeProductsQuery,
  productsInfiniteQueryOptions,
} from "@/lib/hooks/use-products"
import { createFileRoute, notFound } from "@tanstack/react-router"
import { getRegion } from "@/lib/data/regions"
import Store from "@/pages/store"
import { sanitize } from "@/lib/utils/sanitize"

export const Route = createFileRoute("/store")({
  validateSearch: (search: Record<string, unknown>) => search,
  loader: async ({ context }) => {
    const countryCode = "in"
    const { queryClient } = context

    const region = await queryClient.ensureQueryData({
      queryKey: ["region", countryCode],
      queryFn: () => getRegion({ country_code: countryCode }),
    })

    if (!region) {
      throw notFound()
    }

    await queryClient.ensureInfiniteQueryData(
      productsInfiniteQueryOptions(homeProductsQuery(region.id))
    )

    return sanitize({
      countryCode,
      region,
    })
  },
  head: ({ loaderData }) => {
    const { region, countryCode } = loaderData || {}
    const regionName = region?.name || countryCode?.toUpperCase()
    const title = `Shop uniforms - ${regionName} | Formwork`
    const description = `Browse our complete collection of products available in ${regionName}. Choose standard sizes and add your logo.`

    return {
      meta: [
        {
          title,
        },
        {
          name: "description",
          content: description,
        },
        {
          property: "og:title",
          content: title,
        },
        {
          property: "og:description",
          content: description,
        },
        {
          property: "og:type",
          content: "website",
        },
        {
          property: "twitter:card",
          content: "summary_large_image",
        },
        {
          property: "twitter:title",
          content: title,
        },
        {
          property: "twitter:description",
          content: description,
        },
      ],
    }
  },
  component: Store,
})
