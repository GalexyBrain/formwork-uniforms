import { Link } from "@tanstack/react-router"

export default function Payments() {
  return (
    <div className="info-page">
      <div className="mx-auto max-w-3xl">
        <h1>Payment information</h1>
        <section>
          <h2>Prices in India</h2>
          <p>
            Prices for India are in Indian rupees (₹). Choose your shopping
            region before adding items. Check your quantities, delivery charges
            and final amount at checkout.
          </p>
          <h2>Payment methods</h2>
          <p>
            Checkout lists the available methods in India. With manual payment,
            placing an order sends the details to the team. Payment is arranged
            separately.
          </p>
          <h2>After placing an order</h2>
          <p>
            Keep your order number for reference. Signed-in customers can also
            find their purchases in order history.
          </p>
          <Link className="underlink mt-6" to="/contact">
            Order help
          </Link>
        </section>
      </div>
    </div>
  )
}
