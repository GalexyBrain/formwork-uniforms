import { getRegion } from "@/lib/data/regions"
import { getRegionPolicies } from "@/lib/utils/store-policies"

export const getStorePolicies = async () => {
  const region = await getRegion({ country_code: "in" })
  return {
    current: getRegionPolicies(region),
    currencyCode: region?.currency_code ?? "inr",
  }
}
