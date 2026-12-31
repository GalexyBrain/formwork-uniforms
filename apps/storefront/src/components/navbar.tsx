import { AccountDropdown } from "@/components/account-dropdown"
import { CartDropdown } from "@/components/cart"
import { Link, useLocation } from "@tanstack/react-router"
import { useState, useEffect } from "react"
export const Navbar = () => {
  const path = useLocation().pathname
  const [open, toggle] = useState(false)
  useEffect(() => {
    toggle(false)
  }, [path])
  return (
    <header
      className="mast"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false)
      }}
    >
      <nav aria-label="Main">
        <button
          className="menu-control"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path d={open ? "M4 4L20 20M20 4L4 20" : "M1 8H23M1 16H23"} />
          </svg>
        </button>
        <Link className="wordmark" to="/" onClick={() => toggle(false)}>
          <i className="brand-mark" aria-hidden="true" />
          Formwork
        </Link>
        <div
          className="destinations"
          data-open={open}
          onClick={() => toggle(false)}
        >
          <Link to="/store">Uniforms</Link>
          <Link to="/" hash="embroidery">
            Embroidery
          </Link>
          <Link to="/faq">Ordering guide</Link>
        </div>
        <div className="utilities">
          <AccountDropdown />
          <CartDropdown />
        </div>
      </nav>
    </header>
  )
}
