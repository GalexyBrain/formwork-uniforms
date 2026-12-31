import AddressForm from "@/components/address-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { useSetCartAddresses } from "@/lib/hooks/use-checkout"
import { AddressFormData } from "@/lib/types/global"
import { HttpTypes } from "@medusajs/types"
import { useState } from "react"

interface AddressStepProps {
  cart: HttpTypes.StoreCart
  onNext: () => void
}

const AddressStep = ({ cart, onNext }: AddressStepProps) => {
  const setAddressesMutation = useSetCartAddresses()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isShippingAddressValid, setIsShippingAddressValid] = useState(false)
  const [isBillingAddressValid, setIsBillingAddressValid] = useState(false)
  const [email, setEmail] = useState(cart.email || "")
  const savedShipping =
    cart.shipping_address?.country_code === "in" ? cart.shipping_address : null
  const savedBilling =
    cart.billing_address?.country_code === "in" ? cart.billing_address : null
  const [shippingAddress, setShippingAddress] = useState<AddressFormData>({
    first_name: savedShipping?.first_name || "",
    last_name: savedShipping?.last_name || "",
    company: savedShipping?.company || "",
    address_1: savedShipping?.address_1 || "",
    address_2: savedShipping?.address_2 || "",
    city: savedShipping?.city || "",
    postal_code: savedShipping?.postal_code || "",
    province: savedShipping?.province || "",
    country_code: "in",
    phone: savedShipping?.phone || "",
  })
  const [billingAddress, setBillingAddress] = useState<AddressFormData>({
    first_name: savedBilling?.first_name || "",
    last_name: savedBilling?.last_name || "",
    company: savedBilling?.company || "",
    address_1: savedBilling?.address_1 || "",
    address_2: savedBilling?.address_2 || "",
    city: savedBilling?.city || "",
    postal_code: savedBilling?.postal_code || "",
    province: savedBilling?.province || "",
    country_code: "in",
    phone: savedBilling?.phone || "",
  })

  const [sameAsBilling, setSameAsBilling] = useState(
    () =>
      !savedBilling?.address_1 ||
      (Object.keys(shippingAddress) as (keyof AddressFormData)[]).every(
        (k) => shippingAddress[k] === billingAddress[k]
      )
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSubmitting) return

    setIsSubmitting(true)

    try {
      const submitData = new FormData()

      // Add email
      submitData.append("email", email)

      // Add shipping address
      Object.entries(shippingAddress).forEach(([key, value]) => {
        submitData.append(`shipping_address.${key}`, value)
      })

      // Add billing address (same as shipping if checkbox is checked)
      const billingData = sameAsBilling ? shippingAddress : billingAddress
      Object.entries(billingData).forEach(([key, value]) => {
        submitData.append(`billing_address.${key}`, value)
      })

      await setAddressesMutation.mutateAsync(submitData)
      onNext()
    } catch {
      // Error handled by mutation
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid = () => {
    const emailValid = email.trim() && email.includes("@")

    return (
      emailValid &&
      isShippingAddressValid &&
      (isBillingAddressValid || sameAsBilling)
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h3 className="text-zinc-900 !text-base font-semibold">
            Shipping Address
          </h3>
          <p className="text-sm text-zinc-600">
            Fields marked * are required. Delivery is available within India.
          </p>
          <AddressForm
            addressFormData={shippingAddress}
            setAddressFormData={setShippingAddress}
            setIsFormValid={setIsShippingAddressValid}
          />
        </div>

        {/* Billing Address Checkbox */}
        <div className="flex items-center gap-x-2">
          <Checkbox
            id="same_as_billing"
            type="checkbox"
            checked={sameAsBilling}
            onChange={(e) => setSameAsBilling(!!e.target.checked)}
          />
          <label htmlFor="same_as_billing" className="text-sm">
            Billing address is the same as shipping address
          </label>
        </div>

        {/* Billing Address (if different) */}
        {!sameAsBilling && (
          <div className="flex flex-col gap-2">
            <h3 className="text-zinc-900 !text-base font-semibold">
              Billing Address
            </h3>
            <AddressForm
              prefix="billing-"
              addressFormData={billingAddress}
              setAddressFormData={setBillingAddress}
              setIsFormValid={setIsBillingAddressValid}
            />
          </div>
        )}

        {/* Email */}
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="block text-sm font-medium">
            Email address *
          </label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full"
          />
          <p className="text-xs text-zinc-600">
            We’ll use this address for questions about your order.
          </p>
        </div>

        {setAddressesMutation.error && (
          <p role="alert" className="text-red-700">
            {setAddressesMutation.error.message}
          </p>
        )}
        <div className="flex">
          <Button type="submit" disabled={!isFormValid() || isSubmitting}>
            {isSubmitting ? "Saving address…" : "Continue to delivery"}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default AddressStep
