import CheckoutProgress from "@/components/checkout-progress"
import { CartEmpty } from "@/components/cart"
import { StripeElementsProvider } from "@/components/stripe-elements-provider"
import { Loading } from "@/components/ui/loading"
import { isPaidWithGiftCard } from "@/lib/utils/checkout"
import { useCart } from "@/lib/hooks/use-cart"
import { type CheckoutStep, CheckoutStepKey } from "@/lib/types/global"
import { useLoaderData, useNavigate } from "@tanstack/react-router"
import { lazy, Suspense, useCallback, useEffect, useMemo } from "react"

const DeliveryStep = lazy(() => import("@/components/checkout-delivery-step"))
const AddressStep = lazy(() => import("@/components/checkout-address-step"))
const PaymentStep = lazy(() => import("@/components/checkout-payment-step"))
const ReviewStep = lazy(() => import("@/components/checkout-review-step"))
const CheckoutSummary = lazy(() => import("@/components/checkout-summary"))

const Checkout = () => {
  const { step, region } = useLoaderData({
    from: "/checkout",
  })
  const { data: cart, isLoading: cartLoading, error, refetch } = useCart()
  const navigate = useNavigate()

  const steps: CheckoutStep[] = useMemo(() => {
    return [
      {
        key: CheckoutStepKey.ADDRESSES,
        title: "Addresses",
        description: "Enter your shipping and billing addresses.",
        completed:
          !!cart?.shipping_address?.address_1 &&
          !!cart.billing_address?.address_1 &&
          cart.shipping_address.country_code === "in" &&
          cart.billing_address?.country_code === "in",
      },
      {
        key: CheckoutStepKey.DELIVERY,
        title: "Delivery",
        description: "Select a shipping method.",
        completed: !!cart?.shipping_methods?.length,
      },
      {
        key: CheckoutStepKey.PAYMENT,
        title: "Payment",
        description:
          "Select a payment method. You won't be charged until you place your order.",
        completed:
          !!cart &&
          (isPaidWithGiftCard(cart) ||
            !!cart.payment_collection?.payment_sessions?.length),
      },
      {
        key: CheckoutStepKey.REVIEW,
        title: "Review",
        description: "Review your order details before placing your order.",
        completed: false,
      },
    ]
  }, [cart])

  const currentStepIndex = useMemo(
    () => steps.findIndex((s) => s.key === step),
    [step, steps]
  )

  const goToStep = useCallback(
    (stepKey: CheckoutStepKey) => {
      navigate({
        to: "/checkout",
        search: { step: stepKey },
        replace: true,
      })
    },
    [navigate]
  )

  useEffect(() => {
    // Determine which step to show based on cart state
    if (!cart) {
      return
    }

    if (
      step !== CheckoutStepKey.ADDRESSES &&
      currentStepIndex >= 0 &&
      !steps[0].completed
    ) {
      goToStep(CheckoutStepKey.ADDRESSES)
      return
    }

    if (
      step !== CheckoutStepKey.DELIVERY &&
      currentStepIndex >= 1 &&
      !steps[1].completed
    ) {
      goToStep(CheckoutStepKey.DELIVERY)
      return
    }

    if (
      step !== CheckoutStepKey.PAYMENT &&
      currentStepIndex >= 2 &&
      !steps[2].completed
    ) {
      goToStep(CheckoutStepKey.PAYMENT)
      return
    }
  }, [cart, steps, step, currentStepIndex, goToStep])

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1
    if (nextIndex < steps.length) {
      goToStep(steps[nextIndex].key)
    }
  }

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1
    if (prevIndex >= 0) {
      goToStep(steps[prevIndex].key)
    }
  }

  const isPaymentOrReview =
    step === CheckoutStepKey.PAYMENT || step === CheckoutStepKey.REVIEW

  if (error)
    return (
      <div className="order-page" role="alert">
        Couldn’t load checkout.{" "}
        <button className="underline" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    )
  if (cartLoading)
    return (
      <div className="order-page">
        <Loading />
      </div>
    )
  if (cart && cart.region_id !== region.id)
    return (
      <div className="order-page" role="status">
        Updating prices for {region.name}.{" "}
        <button className="underline" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  if (!cart?.items?.length)
    return (
      <div className="order-page">
        <CartEmpty />
      </div>
    )
  return (
    <div className="order-page checkout">
      <h1>Checkout</h1>
      {/* Progress Steps */}
      <CheckoutProgress
        steps={steps}
        currentStepIndex={currentStepIndex}
        handleStepChange={goToStep}
      />
      <div className="checkout-grid">
        <div className="space-y-6 min-w-0">
          <div key={step}>
            <h2>{steps[currentStepIndex].title}</h2>
            <p className="text-zinc-600 mt-2">
              {steps[currentStepIndex].description}
            </p>
          </div>
          <Suspense fallback={<Loading />}>
            {/* Address Step */}
            {step === CheckoutStepKey.ADDRESSES && (
              <AddressStep cart={cart} onNext={handleNext} />
            )}

            {/* Delivery Step */}
            {step === CheckoutStepKey.DELIVERY && (
              <DeliveryStep
                cart={cart}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}

            {/* Payment and Review Steps. The payment step stays mounted during review, so the card details
                    entered in Stripe's payment element can be confirmed when placing the order. */}
            {isPaymentOrReview && (
              <StripeElementsProvider cart={cart}>
                <div
                  style={{
                    visibility:
                      step !== CheckoutStepKey.PAYMENT ? "hidden" : "visible",
                    overflow:
                      step !== CheckoutStepKey.PAYMENT ? "hidden" : "auto",
                    height: step !== CheckoutStepKey.PAYMENT ? 0 : "auto",
                  }}
                >
                  <PaymentStep
                    cart={cart}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                </div>
                {step === CheckoutStepKey.REVIEW && (
                  <ReviewStep cart={cart} onBack={handleBack} />
                )}
              </StripeElementsProvider>
            )}
          </Suspense>
        </div>

        {/* Right Column - Order Summary */}
        <Suspense fallback={<Loading />}>
          <CheckoutSummary cart={cart} />
        </Suspense>
      </div>
    </div>
  )
}

export default Checkout
