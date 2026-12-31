import { HttpTypes } from "@medusajs/types"
import { clsx } from "clsx"

type AddressProps = {
  address:
    | HttpTypes.StoreCustomerAddress
    | HttpTypes.StoreCartAddress
    | HttpTypes.StoreOrderAddress
  className?: string
}

const Address = ({ address, className }: AddressProps) => {
  return (
    <p className={clsx("text-sm text-secondary-text", className)}>
      {address.first_name} {address.last_name}
      <br />
      {address.company && (
        <>
          {address.company}
          <br />
        </>
      )}
      {address.address_1}
      {address.address_2 && `, ${address.address_2}`}
      <br />
      {[address.city, address.province, address.postal_code]
        .filter(Boolean)
        .join(", ")}
      <br />
      {address.country_code === "in"
        ? "India"
        : address.country_code?.toUpperCase()}
    </p>
  )
}

export default Address
