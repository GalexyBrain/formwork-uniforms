import type { MedusaContainer } from "@medusajs/framework"
import { Modules } from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  updateStoresWorkflow,
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
} from "@medusajs/medusa/core-flows"
import { indiaPrices } from "../lib/india-prices"

// Extend the seeded demo without replacing existing prices, shipping options or orders.
export default async function india({
  container,
}: {
  container: MedusaContainer
}) {
  const [store] = await container
    .resolve(Modules.STORE)
    .listStores({}, { relations: ["supported_currencies"] })
  const regions = await container
    .resolve(Modules.REGION)
    .listRegions({}, { relations: ["countries"] })
  let region = regions.find((r) => r.countries?.some((c) => c.iso_2 === "in"))
  if (region && region.currency_code !== "inr")
    throw new Error("India already belongs to another currency region.")
  if (!region) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "India",
            currency_code: "inr",
            countries: ["in"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    })
    region = result[0]
  }
  if (!store.supported_currencies)
    throw new Error("Store currencies unavailable")
  const currencies = new Set([
    ...store.supported_currencies.map((c) => c.currency_code),
    "inr",
  ])
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        default_region_id: region.id,
        supported_currencies: [...currencies].map((currency_code) => ({
          currency_code,
          is_default: currency_code === "inr",
        })),
      },
    },
  })
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  const [set] = await fulfillment.listFulfillmentSets({ type: "shipping" })
  const zones = await fulfillment.listServiceZones(
    { fulfillment_set: { id: set.id } },
    { relations: ["geo_zones"] },
  )
  let zone = zones.find((z) => z.geo_zones.some((g) => g.country_code === "in"))
  if (!zone) {
    const { result } = await createServiceZonesWorkflow(container).run({
      input: {
        data: [
          {
            name: "India",
            fulfillment_set_id: set.id,
            geo_zones: [{ type: "country", country_code: "in" }],
          },
        ],
      },
    })
    zone = result[0]
  }
  if (
    !(
      await fulfillment.listShippingOptions({
        service_zone: { id: zone.id },
        shipping_profile_id: profile.id,
      })
    ).length
  ) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Standard delivery",
          service_zone_id: zone.id,
          shipping_profile_id: profile.id,
          provider_id: "manual_manual",
          price_type: "flat",
          type: {
            label: "Standard delivery",
            description: "Delivery within India",
            code: "india-standard",
          },
          prices: [{ currency_code: "inr", amount: 0 }],
          rules: [
            { attribute: "enabled_in_store", operator: "eq", value: "true" },
            { attribute: "is_return", operator: "eq", value: "false" },
          ],
        },
      ],
    })
  }
  const { data } = await container
    .resolve("query")
    .graph({
      entity: "product",
      fields: [
        "handle",
        "variants.price_set.id",
        "variants.price_set.prices.currency_code",
      ],
      filters: { handle: Object.keys(indiaPrices) },
    })
  const pricing = container.resolve(Modules.PRICING)
  let added = 0
  for (const product of data) {
    for (const variant of product.variants ?? []) {
      const priceSet = variant?.price_set
      if (!priceSet || priceSet.prices?.some((p) => p?.currency_code === "inr"))
        continue
      await pricing.addPrices({
        priceSetId: priceSet.id,
        prices: [
          {
            currency_code: "inr",
            amount: indiaPrices[product.handle],
            rules: {},
          },
        ],
      })
      added++
    }
  }
  console.log("India ready. Added INR prices to " + added + " variants.")
}
