import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AddressFormData } from "@/lib/types/global"
import { HttpTypes } from "@medusajs/types"
import { clsx } from "clsx"
import { useCallback, useEffect, useState } from "react"

interface AddressFormProps {
  prefix?: string
  addressFormData: AddressFormData
  setAddressFormData: React.Dispatch<React.SetStateAction<AddressFormData>>
  shouldHandleSubmit?: boolean
  setIsFormValid?: (isValid: boolean) => void
  onSubmit?:
    | ((address: HttpTypes.StoreCreateCustomerAddress) => void)
    | ((address: HttpTypes.StoreAddAddress) => void)
  onCancel?: () => void
  isLoading?: boolean
  className?: string
}

const AddressForm = ({
  prefix = "",
  addressFormData,
  setAddressFormData,
  shouldHandleSubmit = false,
  setIsFormValid,
  onSubmit,
  onCancel,
  isLoading,
  className,
}: AddressFormProps) => {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  )

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {}

    if (!addressFormData.first_name?.trim())
      newErrors.first_name = "First name is required"
    if (!addressFormData.last_name?.trim())
      newErrors.last_name = "Last name is required"
    if (!addressFormData.address_1?.trim())
      newErrors.address_1 = "Address is required"
    if (!addressFormData.city?.trim()) newErrors.city = "City is required"
    if (!addressFormData.postal_code?.trim())
      newErrors.postal_code = "Postal code is required"
    if (!/^[1-9]\d{5}$/.test(addressFormData.postal_code ?? ""))
      newErrors.postal_code = "Enter a 6-digit PIN code"
    if (!addressFormData.province?.trim())
      newErrors.province = "Enter your state"
    if (addressFormData.country_code !== "in")
      newErrors.country_code = "Only Indian addresses are supported"
    setErrors(newErrors)
    const isValid = Object.keys(newErrors).length === 0
    setIsFormValid?.(isValid)
    return isValid
  }, [addressFormData, setIsFormValid])

  const handleChange = (field: string, value: string) => {
    setAddressFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
    setTouchedFields((prev) => ({ ...prev, [field]: true }))
  }

  useEffect(() => {
    validateForm()
  }, [validateForm])

  const handleSubmit = () => {
    if (!validateForm() || !shouldHandleSubmit) return

    if (onSubmit) {
      onSubmit(
        addressFormData as HttpTypes.StoreCreateCustomerAddress &
          HttpTypes.StoreAddAddress
      )
    }
  }

  return (
    <div className={clsx("space-y-4", className)}>
      {/* Name fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={prefix + "first_name"}
            className="block text-sm font-medium"
          >
            First Name *
          </label>
          <Input
            name="first_name"
            id={prefix + "first_name"}
            type="text"
            autoComplete="given-name"
            value={addressFormData.first_name || ""}
            onChange={(e) => handleChange("first_name", e.target.value)}
            placeholder="First name"
          />
          {errors.first_name && touchedFields.first_name && (
            <div className="text-rose-900 text-sm mt-1">
              {errors.first_name}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={prefix + "last_name"}
            className="block text-sm font-medium"
          >
            Last Name *
          </label>
          <Input
            name="last_name"
            id={prefix + "last_name"}
            type="text"
            autoComplete="family-name"
            value={addressFormData.last_name || ""}
            onChange={(e) => handleChange("last_name", e.target.value)}
            placeholder="Last name"
          />
          {errors.last_name && touchedFields.last_name && (
            <div className="text-rose-900 text-sm mt-1">{errors.last_name}</div>
          )}
        </div>
      </div>

      {/* Company */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={prefix + "company"}
          className="block text-sm font-medium"
        >
          Company
        </label>
        <Input
          name="company"
          id={prefix + "company"}
          type="text"
          autoComplete="organization"
          value={addressFormData.company || ""}
          onChange={(e) => handleChange("company", e.target.value)}
          placeholder="Company name"
        />
      </div>

      {/* Address fields */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={prefix + "address_1"}
          className="block text-sm font-medium"
        >
          Address Line 1 *
        </label>
        <Input
          name="address_1"
          id={prefix + "address_1"}
          type="text"
          autoComplete="street-address"
          value={addressFormData.address_1 || ""}
          onChange={(e) => handleChange("address_1", e.target.value)}
          placeholder="Address line 1"
        />
        {errors.address_1 && touchedFields.address_1 && (
          <div className="text-rose-900 text-sm mt-1">{errors.address_1}</div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={prefix + "address_2"}
          className="block text-sm font-medium"
        >
          Address Line 2
        </label>
        <Input
          name="address_2"
          id={prefix + "address_2"}
          type="text"
          value={addressFormData.address_2 || ""}
          onChange={(e) => handleChange("address_2", e.target.value)}
          placeholder="Address line 2"
        />
      </div>

      {/* City, Province, Postal Code */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={prefix + "city"}
            className="block text-sm font-medium"
          >
            City *
          </label>
          <Input
            name="city"
            id={prefix + "city"}
            type="text"
            autoComplete="address-level2"
            value={addressFormData.city || ""}
            onChange={(e) => handleChange("city", e.target.value)}
            placeholder={"Bengaluru"}
          />
          {errors.city && touchedFields.city && (
            <div className="text-rose-900 text-sm mt-1">{errors.city}</div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={prefix + "province"}
            className="block text-sm font-medium"
          >
            "State *"
          </label>
          <Input
            name="province"
            id={prefix + "province"}
            type="text"
            autoComplete="address-level1"
            value={addressFormData.province || ""}
            onChange={(e) => handleChange("province", e.target.value)}
            placeholder={"Karnataka"}
          />
          {touchedFields.province && errors.province && (
            <div className="text-rose-900 text-sm">{errors.province}</div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={prefix + "postal_code"}
            className="block text-sm font-medium"
          >
            "PIN code *"
          </label>
          <Input
            name="postal_code"
            id={prefix + "postal_code"}
            type="text"
            autoComplete="postal-code"
            value={addressFormData.postal_code || ""}
            onChange={(e) => handleChange("postal_code", e.target.value)}
            placeholder={"560001"}
            inputMode={"numeric"}
          />
          {errors.postal_code && touchedFields.postal_code && (
            <div className="text-rose-900 text-sm mt-1">
              {errors.postal_code}
            </div>
          )}
        </div>
      </div>

      {/* Country */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={prefix + "country_code"}
          className="block text-sm font-medium text-zinc-900 mb-2"
        >
          Country *
        </label>
        <input
          id={prefix + "country_code"}
          value="India"
          readOnly
          className="w-full bg-transparent py-2"
        />
        {errors.country_code && touchedFields.country_code && (
          <div className="text-rose-900 text-sm mt-1">
            {errors.country_code}
          </div>
        )}
      </div>

      {/* Phone */}
      <div className="flex flex-col gap-2">
        <label htmlFor={prefix + "phone"} className="block text-sm font-medium">
          Phone
        </label>
        <Input
          name="phone"
          id={prefix + "phone"}
          type="tel"
          autoComplete="tel"
          value={addressFormData.phone || ""}
          onChange={(e) => handleChange("phone", e.target.value)}
          placeholder={"+91 mobile number"}
        />
      </div>

      {/* Action buttons */}
      {shouldHandleSubmit && (
        <div className="flex items-center justify-end gap-x-4 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading} variant="primary">
            Save
          </Button>
        </div>
      )}
    </div>
  )
}

export default AddressForm
