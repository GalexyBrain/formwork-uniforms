import { useQuery } from "@tanstack/react-query"
import { sdk } from "@/lib/utils/sdk"

export const useCustomerOrders = (customerId?: string) => {
  return useQuery({
    queryKey: ["customer", "orders", customerId],
    enabled: !!customerId,
    queryFn: async () => {
      const { orders } = await sdk.store.order.list()
      return orders
    },
    retry: false,
  })
}
