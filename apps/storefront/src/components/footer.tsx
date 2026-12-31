import { Link } from "@tanstack/react-router"

export default function Footer() {
  return (
    <footer className="foot">
      <Link className="wordmark" to="/">
        <i className="brand-mark" aria-hidden="true" />
        Formwork
      </Link>
      <section>
        <h2>Uniforms</h2>
        <Link to="/store">Shop all</Link>
        <Link to="/" hash="embroidery">
          Embroidery
        </Link>
        <Link to="/faq">Ordering guide</Link>
      </section>
      <section>
        <h2>Your orders</h2>
        <Link to="/cart">View cart</Link>
        <Link to="/account">My account</Link>
        <Link to="/account/orders">Order history</Link>
        <Link to="/contact">Order help</Link>
      </section>
      <div>India &middot; INR</div>
    </footer>
  )
}
