import { getRegion } from "@/lib/data/regions"
import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { HttpTypes } from "@medusajs/types"
import { queryKeys } from "@/lib/utils/query-keys"
import { sdk } from "@/lib/utils/sdk"
import {
  getStoredCart,
  setStoredCart,
  addItemOptimistically,
  createOptimisticCartItem,
  getCurrentCart,
  rollbackOptimisticCart,
  createOptimisticCart,
} from "@/lib/utils/cart"

const DEFAULT_CART_FIELDS =
  "+items.total,+item_subtotal,+shipping_methods.name,+shipping_methods.shipping_option_id"

export const useCart = ({ fields }: { fields?: string } = {}) => {
  return useQuery({
    queryKey: queryKeys.cart.current(fields),
    queryFn: async () => {
      const id = getStoredCart()
      if (!id) return null
      const { cart } = await sdk.store.cart.retrieve(id, {
        fields: fields || DEFAULT_CART_FIELDS,
      })
      return cart
    },
    staleTime: 0,
  })
}

export const useUpdateCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: cartEditKey,
    scope: { id: "cart-edits" },
    mutationFn: async ({
      fields = DEFAULT_CART_FIELDS,
      ...updates
    }: HttpTypes.StoreUpdateCart & { fields?: string }) => {
      const cartId = getStoredCart()
      if (!cartId) throw new Error("No cart found")
      const { cart } = await sdk.store.cart.update(cartId, updates, { fields })
      return cart
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        predicate: queryKeys.cart.predicate,
      })
    },
    retry: false,
  })
}

export const useCreateCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      region_id,
      fields = DEFAULT_CART_FIELDS,
    }: {
      region_id: string
      fields?: string
    }) => {
      const { cart } = await sdk.store.cart.create({ region_id }, { fields })
      setStoredCart(cart.id)
      return cart
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: queryKeys.cart.predicate })
    },
  })
}

export const useAddToCart = ({ fields }: { fields?: string } = {}) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (variables: {
      variant_id: string
      quantity: number
      country_code: string
      fields?: string
      product?: HttpTypes.StoreProduct
      variant?: HttpTypes.StoreProductVariant
      region?: HttpTypes.StoreRegion
    }) => {
      const {
        variant_id,
        quantity,
        country_code,
        fields: requestFields,
      } = variables
      if (!variant_id) throw new Error("Missing variant ID when adding to cart")

      let cartId = getStoredCart()

      if (!cartId) {
        const region = await getRegion({ country_code })
        if (!region)
          throw new Error(`Region not found for country code: ${country_code}`)
        const { cart } = await sdk.store.cart.create(
          { region_id: region.id },
          {
            fields: requestFields || fields || DEFAULT_CART_FIELDS,
          }
        )
        setStoredCart(cart.id)
        cartId = cart.id
      }

      const response = await sdk.store.cart.createLineItem(
        cartId,
        { variant_id, quantity },
        { fields: requestFields || fields || DEFAULT_CART_FIELDS }
      )
      return response.cart
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ predicate: queryKeys.cart.predicate })
      let previousCart = getCurrentCart(queryClient, fields)
      let didCartExist = true

      if (!previousCart && variables.region) {
        previousCart = createOptimisticCart(variables.region)
        didCartExist = false
      }

      if (previousCart && variables.product && variables.variant) {
        const optimisticItem = createOptimisticCartItem(
          variables.variant,
          variables.product,
          variables.quantity
        )
        addItemOptimistically(queryClient, optimisticItem, previousCart, fields)
      }

      return { previousCart: didCartExist ? previousCart : undefined }
    },
    onError: (err, variables, context) => {
      if (context?.previousCart) {
        rollbackOptimisticCart(queryClient, context.previousCart, fields)
      }
    },
    onSettled: (data) => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          queryKeys.cart.predicate(
            query,
            fields && data ? [fields] : undefined
          ),
      })
      if (data) {
        queryClient.setQueryData(queryKeys.cart.current(fields), data)
      }
    },
  })
}

const cartEditKey = ["cart", "edit"] as const
export const useCartSaving = () =>
  useIsMutating({ mutationKey: cartEditKey }) > 0

export const useUpdateLineItem = ({ fields }: { fields?: string } = {}) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: cartEditKey,
    scope: { id: "cart-edits" },
    mutationFn: async (variables: { line_id: string; quantity: number }) => {
      const cartId = getStoredCart()
      if (!cartId) throw new Error("No cart found")
      const { cart } = await sdk.store.cart.updateLineItem(
        cartId,
        variables.line_id,
        { quantity: variables.quantity },
        { fields: fields || DEFAULT_CART_FIELDS }
      )
      return cart
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        predicate: queryKeys.cart.predicate,
      })
    },
  })
}

export const useDeleteLineItem = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: cartEditKey,
    scope: { id: "cart-edits" },
    mutationFn: async (variables: { line_id: string }) => {
      const cartId = getStoredCart()
      if (!cartId) throw new Error("No cart found")
      await sdk.store.cart.deleteLineItem(cartId, variables.line_id)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        predicate: queryKeys.cart.predicate,
      })
    },
  })
}

export const useApplyPromoCode = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: cartEditKey,
    scope: { id: "cart-edits" },
    mutationFn: async ({ code }: { code: string }) => {
      const cartId = getStoredCart()
      if (!cartId) throw new Error("No cart found")
      const { cart } = await sdk.client.fetch<{ cart: HttpTypes.StoreCart }>(
        `/store/carts/${cartId}/promotions`,
        {
          method: "POST",
          body: { promo_codes: [code] },
        }
      )
      if (
        !cart.promotions?.some(
          (p) => p.code?.toLowerCase() === code.toLowerCase()
        )
      )
        throw new Error("This code does not apply to your order.")
      return cart
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        predicate: queryKeys.cart.predicate,
      })
    },
  })
}

export const useRemovePromoCode = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: cartEditKey,
    scope: { id: "cart-edits" },
    mutationFn: async ({ code }: { code: string }) => {
      const cartId = getStoredCart()
      if (!cartId) throw new Error("No cart found")
      const { cart } = await sdk.client.fetch<{ cart: HttpTypes.StoreCart }>(
        `/store/carts/${cartId}/promotions`,
        {
          method: "DELETE",
          body: { promo_codes: [code] },
        }
      )
      return cart
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        predicate: queryKeys.cart.predicate,
      })
    },
  })
}
