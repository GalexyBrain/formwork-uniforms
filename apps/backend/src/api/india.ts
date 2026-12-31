import type {
  MedusaRequest,
  MedusaResponse,
  MedusaNextFunction,
} from "@medusajs/framework/http"
import { MedusaError, Modules } from "@medusajs/framework/utils"

// Scope this to Store API routes so historical orders remain visible in Admin.
async function indiaRegionId(req: MedusaRequest) {
  const regions = await req.scope
    .resolve(Modules.REGION)
    .listRegions({ currency_code: "inr" }, { relations: ["countries"] })
  const india = regions.find((r) => r.countries?.some((c) => c.iso_2 === "in"))
  if (!india)
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "India is unavailable")
  return india.id
}

export async function indiaRegions(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const id = await indiaRegionId(req)
  if (req.params.id && req.params.id !== id) {
    res.status(404).json({ message: "Region unavailable" })
    return
  }
  if (!req.params.id) {
    const requested = req.filterableFields.id
    req.filterableFields.id =
      !requested || [requested].flat().includes(id) ? id : []
  }
  next()
}

type CartInput = {
  region_id?: string
  shipping_address?: { country_code?: string }
  billing_address?: { country_code?: string }
}

export async function indiaCart(
  req: MedusaRequest<CartInput>,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const input = req.validatedBody ?? req.body
  const addresses = [input.shipping_address, input.billing_address]
  if (
    addresses.some(
      (a) => a?.country_code && a.country_code.toLowerCase() !== "in"
    )
  ) {
    res.status(400).json({ message: "Enter an address in India." })
    return
  }
  if (!req.params.id || input.region_id !== undefined) {
    const id = await indiaRegionId(req)
    if (input.region_id !== undefined && input.region_id !== id) {
      res.status(400).json({ message: "Orders are available only in India." })
      return
    }
    input.region_id = id
  }
  next()
}

// A cart saved before the switch must be repriced before an order can be placed.
export async function indiaCheckout(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const cart = await req.scope
    .resolve(Modules.CART)
    .retrieveCart(req.params.id, {
      relations: ["shipping_address", "billing_address"],
    })
  if (
    cart.region_id !== (await indiaRegionId(req)) ||
    cart.currency_code !== "inr" ||
    cart.shipping_address?.country_code !== "in" ||
    cart.billing_address?.country_code !== "in"
  ) {
    res
      .status(400)
      .json({
        message:
          "Check your Indian delivery and billing addresses before placing the order.",
      })
    return
  }
  next()
}
