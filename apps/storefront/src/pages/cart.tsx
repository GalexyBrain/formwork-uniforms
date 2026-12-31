import {
  CartLineItem,
  CartSummary,
  CartEmpty,
  CartPromo,
} from "@/components/cart"
import { Loading } from "@/components/ui/loading"
import { useCart, useCartSaving } from "@/lib/hooks/use-cart"
import { sortCartItems } from "@/lib/utils/cart"

const DEFAULT_CART_FIELDS =
  "id, *items, total, currency_code, item_subtotal, subtotal, shipping_total, discount_total, tax_total, *shipping_methods, *promotions, metadata"

const Cart = () => {
  const saving = useCartSaving()
  const {
    data: cart,
    isLoading: cartLoading,
    error,
    refetch,
  } = useCart({
    fields: DEFAULT_CART_FIELDS,
  })
  const cartItems = sortCartItems(cart?.items || [])

  const pieces = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  return (
    <div className="order-page">
      {error ? (
        <div role="alert">
          We couldn’t load your cart.{" "}
          <button className="underline" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      ) : cartLoading ? (
        <Loading />
      ) : cartItems.length === 0 ? (
        <CartEmpty />
      ) : (
        <>
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Left: Cart Items */}
            <div className="flex-1 min-w-0">
              <div className="order-heading">
                <h1>Your cart</h1>
                {cartItems.length > 0 && (
                  <a
                    href="/store"
                    className="text-neutral-600 hover:text-neutral-900 text-sm underline"
                  >
                    Continue shopping
                  </a>
                )}
              </div>

              <div className="space-y-6 mb-8">
                {cartItems.map((item, index) => (
                  <div key={item.id}>
                    <CartLineItem
                      item={item}
                      cart={cart!}
                      fields={DEFAULT_CART_FIELDS}
                    />
                    {index < cartItems.length - 1 && (
                      <hr className="bg-neutral-200 mt-6" />
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Right: Order Summary */}
            {cart && (
              <div className="lg:w-96 flex-shrink-0">
                <div className="receipt lg:sticky top-24">
                  <h2>Order summary</h2>

                  <div className="mb-6">
                    <CartSummary cart={cart} />
                  </div>

                  <div className="mb-6">
                    <CartPromo cart={cart} />
                  </div>

                  <button
                    className="primary w-full"
                    disabled={saving}
                    onClick={() => window.location.assign("/checkout")}
                  >
                    {saving ? "Updating cart…" : "Proceed to checkout"}
                  </button>

                  <p className="text-xs text-neutral-600 mt-4 text-center">
                    {pieces} {pieces === 1 ? "piece" : "pieces"} &middot;
                    Shipping calculated at checkout
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default Cart
