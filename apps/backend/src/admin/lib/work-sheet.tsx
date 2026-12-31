import { Button, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import type { HttpTypes } from "@medusajs/framework/types"
import { sdk } from "./client"
import { Progress, countLabel, pieces } from "./production"
import { history } from "../../lib/production"

type Design = {
  color?: string
  notes?: string
  logo?: string
  shape?: string
  x?: number
  y?: number
  width?: number
}
type Item = NonNullable<HttpTypes.AdminOrder["items"]>[number]
const sizes = [
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "3XL",
  "4XL",
  "5XL",
]

function batches(items: Item[]) {
  const groups = new Map<
    string,
    { line: Item; design: Design; items: Item[] }
  >()
  for (const line of items) {
    const design = (line.metadata?.embroidery ?? {}) as Design
    const key = JSON.stringify([
      line.product_id,
      line.product_title,
      line.thumbnail,
      design.color,
      design.notes,
      design.logo,
      design.shape,
      design.x,
      design.y,
      design.width,
    ])
    const batch = groups.get(key) ?? { line, design, items: [] as Item[] }
    batch.items.push(line)
    groups.set(key, batch)
  }
  return [...groups.values()]
}
export function WorkSheet({
  id,
  showProgress = false,
}: {
  id: string
  showProgress?: boolean
}) {
  const {
    data: order,
    error,
    refetch,
  } = useQuery({
    queryKey: ["production", "detail", id],
    queryFn: async () =>
      (
        await sdk.admin.order.retrieve(id, {
          fields: "id,display_id,status,metadata,created_at,*items",
        })
      ).order,
  })
  if (error)
    return (
      <div>
        <Text className="text-ui-fg-error">{error.message}</Text>
        <Button variant="secondary" size="small" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    )
  if (!order) return <Text>Loading production details…</Text>
  return (
    <div
      className="flex flex-col gap-3"
      style={{ marginTop: showProgress ? 0 : 18 }}
    >
      {showProgress && (
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <Heading level="h2">Production · {countLabel(pieces(order))}</Heading>
          <Progress order={order} />
        </div>
      )}
      {batches(order.items ?? []).map(({ line, items, design: d }, index) => {
        const logo =
          typeof d.logo === "string" &&
          /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(d.logo)
            ? d.logo
            : ""
        const position = [d.x, d.y, d.width].every(
          (n) => typeof n === "number" && n >= 0 && n <= 100,
        )
        return (
          <div
            key={line.id}
            className="flex flex-wrap gap-4 py-3 border-t border-ui-border-base"
          >
            {line.thumbnail && (
              <div
                className="relative shrink-0"
                style={{ width: 108, height: 162 }}
              >
                <img
                  src={line.thumbnail}
                  alt={line.product_title ?? "Garment"}
                  className="h-full w-full object-contain"
                />
                {logo && position && (
                  <div
                    className="absolute grid place-items-center"
                    style={{
                      left: d.x + "%",
                      top: d.y + "%",
                      width: d.width + "%",
                      aspectRatio: "1",
                      transform: "translate(-50%,-50%)",
                      borderRadius: d.shape === "circle" ? "50%" : 0,
                    }}
                  >
                    <img
                      className="absolute object-contain"
                      style={{
                        width: d.shape === "circle" ? "70%" : "100%",
                        height: d.shape === "circle" ? "70%" : "100%",
                      }}
                      src={logo}
                      alt="Logo placement"
                    />
                  </div>
                )}
              </div>
            )}
            <div
              className="flex flex-col flex-1 gap-2"
              style={{ minWidth: 170, overflowWrap: "anywhere" }}
            >
              <Text weight="plus">
                {line.product_title || line.title} ·{" "}
                {String(d.color || "Standard color")} ·{" "}
                {countLabel(items.reduce((n, i) => n + Number(i.quantity), 0))}
              </Text>
              <div className="flex flex-wrap gap-2">
                {items
                  .sort(
                    (a, b) =>
                      sizes.indexOf(a.variant_title ?? "") -
                      sizes.indexOf(b.variant_title ?? ""),
                  )
                  .map((i) => (
                    <Text
                      key={i.id}
                      size="small"
                      weight="plus"
                      className="bg-ui-bg-subtle px-3 py-1 rounded-md"
                    >
                      {i.variant_title || i.title} × {i.quantity}
                    </Text>
                  ))}
              </div>
              {logo ? (
                <div className="flex gap-3 items-center flex-wrap">
                  <img
                    src={logo}
                    alt="Customer artwork"
                    style={{
                      width: 54,
                      height: 54,
                      objectFit: "contain",
                      background: "#c5ccd6",
                      padding: 4,
                      borderRadius: 5,
                    }}
                  />
                  <div>
                    <a
                      className="text-ui-fg-interactive text-sm"
                      href={logo}
                      download={
                        "order-" +
                        order.display_id +
                        "-design-" +
                        (index + 1) +
                        "." +
                        logo.split(";")[0].split("/")[1]
                      }
                    >
                      Download artwork
                    </a>
                    <Text size="small" className="text-ui-fg-subtle">
                      {position
                        ? String(d.shape) +
                          " · width " +
                          d.width +
                          "% · center " +
                          d.x +
                          "%, " +
                          d.y +
                          "%"
                        : "Verify placement before stitching"}
                    </Text>
                  </div>
                </div>
              ) : (
                <Text size="small" className="text-ui-fg-subtle">
                  {d.logo
                    ? "Artwork unavailable. Check with customer."
                    : "No logo supplied"}
                </Text>
              )}
              {d.notes && (
                <Text
                  size="small"
                  className="whitespace-pre-wrap bg-ui-bg-subtle px-3 py-2 rounded-md"
                >
                  <strong>Embroidery notes</strong>
                  {"\n"}
                  {String(d.notes)}
                </Text>
              )}
            </div>
          </div>
        )
      })}
      <div className="border-t border-ui-border-base pt-3">
        <Text weight="plus">Production history</Text>
        {[{ stage: "Placed", at: order.created_at }, ...history(order)].map(
          (e, i) => (
            <Text key={i} size="small" className="text-ui-fg-subtle">
              {e.stage} ·{" "}
              {new Date(e.at).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </Text>
          ),
        )}
      </div>
    </div>
  )
}
