import { CartLineItem, CartSummary, CartPromo } from "@/components/cart"
import { Loading } from "@/components/ui/loading"
import { HttpTypes } from "@medusajs/types"
import { Link } from "@tanstack/react-router"
import { Suspense } from "react"

interface CheckoutSummaryProps {
  cart: HttpTypes.StoreCart
}

const CheckoutSummary = ({ cart }: CheckoutSummaryProps) => {
  const count = cart.items?.reduce((n, i) => n + i.quantity, 0) ?? 0
  return (
    <div className="receipt h-fit lg:sticky lg:top-24">
      <h2>Order summary</h2>
      <p className="text-sm mb-4">
        {count} {count === 1 ? "piece" : "pieces"} ·{" "}
        <Link to="/cart" className="underline">
          Edit cart
        </Link>
      </p>
      <div className="flex flex-col gap-8">
        <Suspense fallback={<Loading />}>
          <div className="space-y-4">
            {cart.items?.map((item) => (
              <CartLineItem
                key={item.id}
                item={item}
                cart={cart}
                type="display"
                className="first:pt-0"
              />
            ))}
          </div>
        </Suspense>

        <Suspense fallback={<Loading />}>
          <CartSummary cart={cart} />
        </Suspense>

        <Suspense fallback={<Loading />}>
          <CartPromo cart={cart} />
        </Suspense>
      </div>
    </div>
  )
}

export default CheckoutSummary
