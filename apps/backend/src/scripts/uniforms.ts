import { indiaPrices } from "../lib/india-prices"
import { MedusaContainer } from "@medusajs/framework"
import { Modules, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"]
const catalog = [
  ["Oxford shirt", "Cotton Oxford", "Sky blue,White,Navy"],
  ["Suit jacket", "Wool blend", "Navy,Charcoal,Black"],
  ["Piqué polo", "Cotton piqué", "Forest,Navy,White"],
  ["Formal trousers", "Wool blend", "Charcoal,Navy,Black"],
  ["Crew T-shirt", "Cotton jersey", "Ivory,Black,Navy"],
  ["Team jersey", "Polyester knit", "Cobalt,Maroon,Black"],
] as const

export default async function uniforms({
  container,
}: {
  container: MedusaContainer
}) {
  const [store] = await container.resolve(Modules.STORE).listStores()
  const [profile] = await container
    .resolve(Modules.FULFILLMENT)
    .listShippingProfiles({ type: "default" })
  const existing = await container
    .resolve(Modules.PRODUCT)
    .listProducts({}, { select: ["handle"], take: null })
  const products = catalog.flatMap(([title, material, colors], index) => {
    const handle =
      "uniform-" +
      ["oxford", "jacket", "polo", "trousers", "tee", "jersey"][index]
    if (existing.some((p) => p.handle === handle)) return []
    const bottom = index === 3
    const url =
      (process.env.UNIFORM_ASSET_URL || "http://localhost:9000/static") +
      "/" +
      handle +
      ".jpg"
    return [
      {
        handle,
        title,
        material,
        thumbnail: url,
        images: [{ url }],
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: profile.id,
        sales_channels: [{ id: store.default_sales_channel_id! }],
        metadata: {
          uniform: {
            group: bottom ? "Bottoms" : "Tops",
            colors: colors.split(","),
            shape: "square",
            x: bottom ? 42 : 39,
            y: bottom ? 25 : 34,
            width: bottom ? 9 : 12,
          },
        },
        options: [{ title: "Size", values: sizes }],
        variants: sizes.map((size) => ({
          title: size,
          sku: handle + "-" + size,
          options: { Size: size },
          manage_inventory: false,
          prices: [{ currency_code: "inr", amount: indiaPrices[handle] }],
        })),
      },
    ]
  })
  if (products.length)
    await createProductsWorkflow(container).run({ input: { products } })
}
