import ShippingItemSelector from "@/components/shipping-item-selector"
import { Button } from "@/components/ui/button"
import {
  useSetCartShippingMethod,
  useShippingOptions,
} from "@/lib/hooks/use-checkout"
import { HttpTypes } from "@medusajs/types"
import { useEffect, useState } from "react"

interface DeliveryStepProps {
  cart: HttpTypes.StoreCart
  onNext: () => void
  onBack: () => void
}

const DeliveryStep = ({ cart, onNext, onBack }: DeliveryStepProps) => {
  const {
    data: shippingOptions,
    error,
    isLoading,
    refetch,
  } = useShippingOptions({ cart_id: cart.id })
  const setShippingMethodMutation = useSetCartShippingMethod()
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    cart.shipping_methods?.[0]?.shipping_option_id || ""
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    // Auto-select first option if none selected and options are available
    if (
      shippingOptions?.length &&
      !shippingOptions.some((option) => option.id === selectedOptionId)
    ) {
      setSelectedOptionId(shippingOptions[0].id)
    }
  }, [shippingOptions, selectedOptionId])

  const handleSubmit = async () => {
    if (!selectedOptionId || isSubmitting) return

    setIsSubmitting(true)
    setShippingMethodMutation.mutate(
      {
        shipping_option_id: selectedOptionId,
      },
      {
        onSuccess: () => {
          onNext()
        },
        onSettled: () => {
          setIsSubmitting(false)
        },
      }
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        {isLoading && <p>Checking delivery options…</p>}
        {error && (
          <p role="alert">
            Couldn’t load delivery options.{" "}
            <button className="underline" onClick={() => void refetch()}>
              Try again
            </button>
          </p>
        )}
        {!error && !isLoading && !shippingOptions?.length && (
          <p role="status">
            No delivery options for this address. Go back to check the country
            and postal code.
          </p>
        )}
        {setShippingMethodMutation.error && (
          <p role="alert" className="text-red-700">
            {setShippingMethodMutation.error.message}
          </p>
        )}
        {shippingOptions?.map((option) => (
          <ShippingItemSelector
            key={option.id}
            shippingOption={option}
            isSelected={selectedOptionId === option.id}
            handleSelect={setSelectedOptionId}
            cart={cart}
          />
        ))}
      </div>

      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={
            !shippingOptions?.some(
              (option) => option.id === selectedOptionId
            ) || isSubmitting
          }
        >
          {isSubmitting ? "Saving…" : "Continue to payment"}
        </Button>
      </div>
    </div>
  )
}

export default DeliveryStep
