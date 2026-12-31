import { Link, useLoaderData } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { useProducts, homeProductsQuery } from "@/lib/hooks/use-products"
import { formatPrice } from "@/lib/utils/price"
import type { HttpTypes } from "@medusajs/types"
import { swatches, type Uniform } from "@/lib/utils/uniform"
import { ArrowRight, MagnifyingGlass } from "@medusajs/icons"

export function Catalog({
  region,
  featured = false,
}: {
  region: HttpTypes.StoreRegion
  featured?: boolean
}) {
  const [group, setGroup] = useState("All")
  const [query, setQuery] = useState("")
  const {
    data,
    isPending,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useProducts(homeProductsQuery(region.id))
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !error) void fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, error, fetchNextPage])
  const products =
    data?.pages
      .flatMap((page) => page.products)
      .filter((p) => {
        const u = p.metadata?.uniform as Uniform | undefined
        return (
          u?.colors?.length &&
          (group === "All" || group === u.group) &&
          p.title.toLowerCase().includes(query.trim().toLowerCase())
        )
      }) ?? []
  if (featured) {
    const rank = (handle: string) =>
      ["uniform-oxford", "uniform-jacket", "uniform-tee"].includes(handle)
        ? 1
        : 0
    products.sort((a, b) => rank(b.handle) - rank(a.handle))
  }
  return (
    <section className="catalog">
      {featured ? (
        <div className="collection-title">
          <h2>Uniform essentials</h2>
          <Link to="/store" className="underlink">
            View all uniforms <ArrowRight />
          </Link>
        </div>
      ) : (
        <div className="catalog-tools">
          <div role="group" aria-label="Uniform type">
            {["All", "Tops", "Bottoms"].map((g) => (
              <button
                key={g}
                aria-pressed={group === g}
                onClick={() => setGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <label className="find-style">
            <MagnifyingGlass />
            <input
              type="search"
              placeholder="Search uniforms"
              aria-label="Search uniforms"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      )}
      {error ? (
        "Unable to load uniforms. Please refresh."
      ) : isPending ? (
        "Loading uniforms…"
      ) : !products.length && !hasNextPage ? (
        <div className="no-matches" role="status">
          No matching uniforms.{" "}
          <button
            className="underline"
            onClick={() => {
              setQuery("")
              setGroup("All")
            }}
          >
            Clear filters
          </button>
        </div>
      ) : null}
      <div className="garments">
        {products.slice(0, featured ? 3 : undefined).map((p, index) => {
          const prices = Array.from(
            new Set<number>(
              p.variants?.flatMap(
                (v) => v.calculated_price?.calculated_amount ?? []
              ) ?? []
            )
          )
          const price = prices.length ? Math.min(...prices) : null
          return (
            <Link
              key={p.id}
              to="/products/$handle"
              params={{ handle: p.handle }}
              className="garment"
            >
              <div className="product-shot">
                <img
                  src={p.thumbnail ?? undefined}
                  alt=""
                  loading={featured || index > 2 ? "lazy" : "eager"}
                />
                <span aria-hidden="true">
                  Customise <ArrowRight />
                </span>
              </div>
              <div className="product-info">
                <h3>{p.title}</h3>
                {price != null && (
                  <span>
                    {prices.length > 1 && "From "}
                    {formatPrice({
                      amount: price,
                      currency_code: region.currency_code,
                    })}
                  </span>
                )}
              </div>
              <div className="color-line">
                {(p.metadata!.uniform as Uniform).colors.map((c) => (
                  <span title={c} key={c}>
                    {swatches[c] ? (
                      <>
                        <i style={{ backgroundColor: swatches[c] }} />
                        <span className="sr-only">{c}</span>
                      </>
                    ) : (
                      c
                    )}
                  </span>
                ))}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
export default function Store() {
  const { region } = useLoaderData({ from: "/store" })
  return (
    <div className="store">
      <div className="store-heading">
        <img src="/images/collection.jpg" alt="" fetchPriority="high" />
        <h1>Shop uniforms</h1>
      </div>
      <Catalog region={region} />
    </div>
  )
}
