import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { addToCartWorkflow } from "@medusajs/medusa/core-flows"
import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"

const selection = z.object({
  product_id: z.string(),
  color: z.string().min(1).max(80),
  notes: z.string().trim().max(1000),
  logo: z
    .string()
    .max(700000)
    .regex(/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/)
    .or(z.literal("")),
  items: z
    .array(
      z.object({
        variant_id: z.string(),
        quantity: z.number().int().positive().max(2147483647),
      }),
    )
    .min(1)
    .max(50),
})

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = selection.safeParse(req.body)
  if (!parsed.success)
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Check your quantities and artwork.",
    )
  const { product_id, color, notes, logo, items } = parsed.data
  const {
    data: [product],
  } = await req.scope.resolve("query").graph({
    entity: "product",
    fields: ["metadata", "variants.id", "status"],
    filters: { id: product_id },
  })
  const settings = product?.metadata?.uniform as
    | { colors: string[]; shape: string; x: number; y: number; width: number }
    | undefined
  if (
    !settings ||
    !Array.isArray(settings.colors) ||
    !settings.colors.includes(color) ||
    product.status !== "published" ||
    new Set(items.map((i) => i.variant_id)).size !== items.length ||
    items.some((i) => !product.variants?.some((v) => v?.id === i.variant_id))
  ) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "This selection has changed. Refresh the product and try again.",
    )
  }
  const { shape, x, y, width } = settings

  if (
    !["circle", "square"].includes(shape) ||
    ![x, y, width].every(Number.isFinite) ||
    width < 3 ||
    width > 60 ||
    x < width / 2 ||
    x > 100 - width / 2 ||
    y < width / 3 ||
    y > 100 - width / 3
  ) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "This garment needs its logo area updated. Please choose another style.",
    )
  }
  if (logo) {
    const bytes = Buffer.from(logo.split(",")[1], "base64")
    const matches = logo.startsWith("data:image/png;")
      ? bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      : logo.startsWith("data:image/jpeg;")
        ? bytes.subarray(0, 3).toString("hex") === "ffd8ff"
        : bytes.toString("ascii", 0, 4) === "RIFF" &&
          bytes.toString("ascii", 8, 12) === "WEBP"
    if (!matches || bytes.length > 512000)
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Choose a PNG, JPG or WebP up to 500 KB.",
      )
  }
  const metadata = { embroidery: { color, notes, logo, shape, x, y, width } }
  await addToCartWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      items: items.map((item) => ({ ...item, metadata })),
    },
  })
  res.json({ success: true })
}
