import { useEffect, useRef } from "react"
import { useToast } from "@/lib/hooks/use-toast"
import { useCart, useUpdateCart } from "@/lib/hooks/use-cart"
import { useRegions } from "@/lib/hooks/use-regions"

// Reprice saved carts created before the switch to India-only ordering.
export const useCartRegionSync = (countryCode: string) => {
  const { data: cart } = useCart()
  const { data: regions } = useRegions({
    fields: "id, currency_code, *countries",
  })
  const updateCartMutation = useUpdateCart()
  const attempted = useRef("")
  const { showToast } = useToast()

  useEffect(() => {
    // Don't run if we're already updating or don't have necessary data
    if (!cart || !regions || !countryCode) {
      return
    }

    const targetRegion = regions.find((r) =>
      r.countries?.some((c) => c.iso_2 === countryCode.toLowerCase())
    )

    if (!targetRegion) {
      return
    }

    // Check if cart's current region matches the target region
    const cartRegionId = cart.region_id
    const needsUpdate = cartRegionId !== targetRegion.id

    const key = cart.id + "-" + targetRegion.id
    if (!needsUpdate) {
      attempted.current = ""
      return
    }
    if (attempted.current === key || updateCartMutation.isPending) return
    attempted.current = key
    updateCartMutation.mutate(
      { region_id: targetRegion.id },
      {
        onError: () =>
          showToast(
            "Could not update the cart currency. Refresh before checkout."
          ),
      }
    )
  }, [cart, regions, countryCode, updateCartMutation, showToast])
}
