import { OrderDetails } from "@/components/order"
import { useLoaderData } from "@tanstack/react-router"

/**
 * Order Confirmation Page Pattern
 *
 * Demonstrates:
 * - useLoaderData for SSR-loaded order
 * - Displaying order after successful checkout
 * - OrderDetails component for order information
 */
const OrderConfirmation = () => {
  const { order } = useLoaderData({
    from: "/order/$orderId/confirmed",
  })

  return (
    <div className="order-page confirmation">
      <h1 className="text-xl mb-2">Thank you for your order</h1>
      <p className="text-secondary-text mb-6">
        Keep your order number for reference.
      </p>
      <OrderDetails order={order} />
    </div>
  )
}

export default OrderConfirmation
