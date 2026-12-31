import { Link } from "@tanstack/react-router"

export default function Contact() {
  const support = import.meta.env.VITE_SUPPORT_EMAIL?.trim()
  return (
    <div className="split-page guide">
      <div className="split-media">
        <img src="/images/atelier.jpg" alt="Embroidered shirt pocket" />
      </div>
      <div className="split-copy">
        <h1>Order help</h1>
        <p>
          For a new order, add colour requests, logo details and lettering in
          the notes on the garment page.
        </p>
        {support ? (
          <>
            <p>
              For help with an existing order, include your order number and the
              email used at checkout.
            </p>
            <a className="primary" href={"mailto:" + support}>
              {support}
            </a>
          </>
        ) : (
          <p>
            Email support is currently unavailable. You can still check your
            account orders and review the ordering guide.
          </p>
        )}
        <div className="flex gap-5 flex-wrap mt-6">
          <Link to="/faq" className="underline">
            Ordering guide
          </Link>
          <Link to="/account/orders" className="underline">
            Order history
          </Link>
        </div>
      </div>
    </div>
  )
}
