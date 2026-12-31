import { useState } from "react"
import type { HttpTypes } from "@medusajs/types"
import { isVariantInStock } from "@/lib/utils/product"

type Variant = HttpTypes.StoreProductVariant
export type Quantities = Record<string, string>
export const limit = (v: Variant) =>
  !isVariantInStock(v) || v.calculated_price?.calculated_amount == null
    ? 0
    : v.manage_inventory && !v.allow_backorder
      ? (v.inventory_quantity ?? 0)
      : 2147483647

export function issue(value: string, max: number) {
  if (!value) return ""
  if (!/^\d+$/.test(value)) return "Enter a whole number of 0 or more."
  if (Number(value) > max)
    return "Maximum quantity is " + max.toLocaleString("en-IN") + "."
  return ""
}

export function useSizes(variants: Variant[]) {
  const [counts, setCounts] = useState<Quantities>({})
  const selected = variants.filter((v) => Object.hasOwn(counts, v.id))
  const chosen = selected.filter((v) => Number(counts[v.id]) > 0)
  const invalid = selected.some((v) => issue(counts[v.id], limit(v)))
  const items = invalid
    ? []
    : chosen.map((v) => ({ variant_id: v.id, quantity: Number(counts[v.id]) }))
  const units = items.reduce((n, i) => n + i.quantity, 0)
  const total = invalid
    ? 0
    : chosen.reduce(
        (sum, v) =>
          sum + Number(counts[v.id]) * v.calculated_price!.calculated_amount!,
        0
      )
  return {
    available: variants.some(limit),
    counts,
    setCounts,
    items,
    units,
    total,
    invalid,
    chosen,
    variants,
  }
}
