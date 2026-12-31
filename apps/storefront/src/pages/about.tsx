import { Link } from "@tanstack/react-router"
import { ArrowRight } from "@medusajs/icons"

const questions = [
  [
    "Can I order just one piece?",
    "Yes. Tap your size once, then add it to your cart. You can order with or without a logo.",
  ],
  [
    "How do I place a bulk order in different sizes?",
    "Select all the sizes you need and type a quantity for each. For example, type 8 beside S and 15 beside XL, then add all 23 pieces to your cart together. You can adjust each size in your cart. We use standard sizes and don’t need individual measurements.",
  ],
  [
    "Can I choose a different colour or fabric?",
    "Each style comes in one fabric. Select a listed colour or describe a custom shade in the notes. To order a second colour, add another batch to your cart.",
  ],
  [
    "How do I add my logo?",
    "Upload a PNG, JPG or WebP up to 500 KB on the product page. Your artwork will appear in the marked area. Use the embroidery notes for lettering, colours or other instructions.",
  ],
  [
    "Can I use more than one logo?",
    "Every size in a batch shares one design. Add your first batch to the cart, then return to the same uniform to upload another logo and choose its sizes.",
  ],
  [
    "Where can I see past orders?",
    "Sign in and open Order history to see the sizes, quantities and embroidery details of orders placed with your account.",
  ],
]

export default function About() {
  return (
    <div className="split-page guide">
      <div className="split-media">
        <img
          src="/images/atelier.jpg"
          alt="Ivory embroidery on the front pocket of a blue shirt"
        />
      </div>
      <div className="split-copy">
        <h1>Ordering guide</h1>
        <div className="questions">
          {questions.map(([title, answer], index) => (
            <details key={title} open={index === 0}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <Link className="primary" to="/store">
          Shop uniforms <ArrowRight />
        </Link>
      </div>
    </div>
  )
}
