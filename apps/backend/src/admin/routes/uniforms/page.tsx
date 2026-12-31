import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Input, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { Link } from "react-router-dom"
import { sdk } from "../../lib/client"
import { Editor } from "../../lib/uniform-editor"

const Uniforms = () => {
  const [search, setSearch] = useState("")
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["products", "uniform-catalog"],
    queryFn: async () => {
      const load = (offset: number) =>
        sdk.admin.product.list({
          fields: "id,title,thumbnail,metadata,status",
          order: "title",
          offset,
          limit: 100,
        })
      const { products, count } = await load(0)
      for (let offset = 100; offset < count; offset += 100)
        products.push(...(await load(offset)).products)
      return products.filter(
        (p) => p.metadata?.uniform || p.metadata?.uniform_draft,
      )
    },
  })
  const term = search.trim().toLowerCase()
  return (
    <div className="flex flex-col gap-4">
      <Container className="flex flex-col gap-3">
        <Heading>Uniforms</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Manage colours and logo placement here. For sizes, prices and
          publication, open the product. To add a garment, choose{" "}
          <strong>Set up uniform</strong> in{" "}
          <Link className="text-ui-fg-interactive" to="/products">
            Products
          </Link>
          .
        </Text>
        <Input
          type="search"
          aria-label="Search uniforms"
          placeholder="Search by garment name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isPending && <Text>Loading uniforms…</Text>}
        {error && (
          <div role="alert">
            {error.message}{" "}
            <Button size="small" onClick={() => void refetch()}>
              Retry
            </Button>
          </div>
        )}
        {data && (
          <Text size="small">
            {data.filter((p) => p.title.toLowerCase().includes(term)).length} of{" "}
            {data.length} garments
          </Text>
        )}
      </Container>
      {data?.map((p) => (
        <section key={p.id} hidden={!p.title.toLowerCase().includes(term)}>
          <Editor
            data={p}
            heading={
              <div className="flex gap-3 items-center flex-wrap">
                {p.thumbnail && (
                  <img
                    style={{ width: 38, height: 50, objectFit: "contain" }}
                    alt=""
                    src={p.thumbnail}
                  />
                )}
                <Link
                  to={"/products/" + p.id}
                  className="text-ui-fg-interactive font-medium"
                >
                  {p.title}
                </Link>
                <Badge
                  size="small"
                  color={p.status === "published" ? "green" : "grey"}
                >
                  {p.status}
                </Badge>
              </div>
            }
          />
        </section>
      ))}
    </div>
  )
}
export const config = defineRouteConfig({ label: "Uniforms" })
export default Uniforms
