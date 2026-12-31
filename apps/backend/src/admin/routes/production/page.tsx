import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Text, Button, Input } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { Link } from "react-router-dom"
import { sdk } from "../../lib/client"
import { Progress, countLabel, pieces } from "../../lib/production"
import { stage, stages } from "../../../lib/production"
import { WorkSheet } from "../../lib/work-sheet"

const pageSize = 20
const Production = () => {
  const [filter, setFilter] = useState("Active")
  const [search, setSearch] = useState("")
  const [oldest, setOldest] = useState(true)
  const [page, setPage] = useState(0)
  const [expanded, expand] = useState("")
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["production", "list"],
    refetchInterval: 30000,
    queryFn: async () => {
      const fetchPage = (offset: number) =>
        sdk.admin.order.list({
          limit: 100,
          offset,
          order: "-created_at",
          fields:
            "id,display_id,email,total,currency_code,status,created_at,metadata,items.quantity,items.product_title,items.variant_title,shipping_address.first_name,shipping_address.last_name,shipping_address.company,shipping_address.city,shipping_address.postal_code",
        })
      const { orders, count } = await fetchPage(0)
      for (let offset = 100; offset < count; offset += 100)
        orders.push(...(await fetchPage(offset)).orders)
      return [...new Map(orders.map((o) => [o.id, o])).values()]
    },
  })
  const term = search.trim().toLowerCase().replace(/^#/, "")
  const matches = (data ?? []).filter((o) =>
    [
      o.display_id,
      o.email,
      o.shipping_address?.company,
      o.shipping_address?.city,
      o.shipping_address?.postal_code,
      o.shipping_address?.first_name + " " + o.shipping_address?.last_name,
      ...(o.items ?? []).map((i) => i.product_title),
    ]
      .join(" ")
      .toLowerCase()
      .includes(term),
  )
  function inView(view: string) {
    return matches.filter(
      (o) =>
        view === "All" ||
        (view === "Active"
          ? !["Canceled", "Finished"].includes(stage(o))
          : stage(o) === view),
    )
  }
  const rows = inView(filter)
  if (oldest) rows.reverse()
  const last = Math.max(0, Math.ceil(rows.length / pageSize) - 1)
  const current = Math.min(page, last)
  return (
    <Container className="p-0 divide-y">
      <div className="px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <Heading>Production</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Review sizes and artwork before accepting. Manage shipping and
            payment in Orders.
          </Text>
        </div>
        <Button
          size="small"
          variant="secondary"
          isLoading={isFetching}
          onClick={() => void refetch()}
        >
          Refresh
        </Button>
      </div>
      <div className="px-6 py-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1" style={{ minWidth: 190 }}>
            <Input
              type="search"
              aria-label="Search orders"
              placeholder="Order number, customer, company or garment"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
            />
          </div>
          <select
            aria-label="Order by"
            className="bg-ui-bg-base border border-ui-border-base rounded-md px-2 py-1 text-sm"
            value={oldest ? "old" : "new"}
            onChange={(e) => {
              setOldest(e.target.value === "old")
              setPage(0)
            }}
          >
            <option value="old">Oldest first</option>
            <option value="new">Newest first</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {["Active", ...stages, "Canceled", "All"].map((s) => (
            <Button
              size="small"
              key={s}
              aria-pressed={s === filter}
              variant={s === filter ? "primary" : "secondary"}
              onClick={() => {
                setFilter(s)
                setPage(0)
              }}
            >
              {s} {data && inView(s).length}
            </Button>
          ))}
        </div>
        <Text size="small" weight="plus">
          {rows.length} {rows.length === 1 ? "order" : "orders"} ·{" "}
          {countLabel(rows.reduce((n, o) => n + pieces(o), 0))}
        </Text>
      </div>
      {error && (
        <div className="px-6 py-4">
          <Text className="text-ui-fg-error">
            {data
              ? "Unable to refresh. Showing the last results. "
              : "Unable to load orders. "}
            {error.message}
          </Text>
        </div>
      )}
      {(isPending || (!rows.length && !error)) && (
        <div className="px-6 py-6">
          <Text className="text-ui-fg-subtle">
            {isPending
              ? "Loading orders…"
              : term
                ? "No matches in this view."
                : "No orders in this view."}
          </Text>
          {!isPending && (
            <Button
              variant="transparent"
              size="small"
              onClick={() => {
                setFilter("All")
                setSearch("")
                setPage(0)
              }}
            >
              Show all orders
            </Button>
          )}
        </div>
      )}
      {rows.slice(current * pageSize, (current + 1) * pageSize).map((o) => {
        const address = o.shipping_address
        const customer =
          address?.company ||
          [address?.first_name, address?.last_name].filter(Boolean).join(" ")
        return (
          <div key={o.id} className="px-6 py-4">
            <div className="flex flex-wrap justify-between gap-4 items-center">
              <div className="min-w-0 flex flex-col gap-1">
                <Link
                  className="text-ui-fg-interactive text-sm font-medium break-words"
                  to={"/orders/" + o.id}
                >
                  #{o.display_id} · {customer || o.email || "Open order"}
                </Link>
                <Text size="small" className="text-ui-fg-subtle">
                  {new Date(o.created_at).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  {customer && o.email && " · " + o.email}
                </Text>
                <Text size="small" weight="plus">
                  {countLabel(pieces(o))} ·{" "}
                  {[...new Set(o.items?.map((i) => i.product_title))].join(
                    ", ",
                  )}
                </Text>
                <Text size="small" className="text-ui-fg-subtle">
                  {[
                    address?.city,
                    address?.postal_code,
                    o.total != null && o.currency_code
                      ? new Intl.NumberFormat("en-IN", {
                          style: "currency",
                          currency: o.currency_code,
                          minimumFractionDigits: 0,
                        }).format(Number(o.total))
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="small"
                  variant="secondary"
                  aria-expanded={expanded === o.id}
                  onClick={() => expand(expanded === o.id ? "" : o.id)}
                >
                  {expanded === o.id ? "Hide details" : "Review details"}
                </Button>
                <Progress order={o} />
              </div>
            </div>
            {expanded === o.id && <WorkSheet id={o.id} />}
          </div>
        )
      })}
      {last > 0 && (
        <div className="flex gap-3 justify-end px-6 py-3 items-center">
          <Text size="small">
            Page {current + 1} of {last + 1}
          </Text>
          <Button
            size="small"
            variant="secondary"
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </Container>
  )
}
export const config = defineRouteConfig({ label: "Production" })
export default Production
