import { Link, useLoaderData } from "@tanstack/react-router"
import { ArrowRight, MagnifyingGlass, XMarkMini } from "@medusajs/icons"
import { useState } from "react"
import { Catalog } from "@/pages/store"

export default function Home() {
  const { region } = useLoaderData({ from: "/" })
  const [detail, setDetail] = useState(false)
  return (
    <div className="front">
      <section className="cover" data-detail={detail}>
        <div className="campaign">
          <img
            fetchPriority="high"
            src="/images/team.jpg?chest"
            alt="Matching sunrise emblems above the front pockets of cream and cobalt work shirts"
            aria-hidden={detail}
          />
          <img
            fetchPriority="low"
            src="/images/detail.jpg"
            alt="Ivory sunrise and red waves embroidered in satin stitch on the blue shirt"
            aria-hidden={!detail}
          />
          <button
            type="button"
            className="detail-toggle"
            onClick={() => setDetail(!detail)}
          >
            {detail ? <XMarkMini /> : <MagnifyingGlass />}
            {detail ? "Show team" : "See embroidery"}
          </button>
        </div>
        <div className="lead">
          <h1>
            Custom <br />
            uniforms<span>.</span>
          </h1>
          <p>
            Order one piece or outfit your whole team. Choose your colour and
            add an embroidered logo.
          </p>
          <Link className="primary light" to="/store">
            Shop uniforms <ArrowRight />
          </Link>
        </div>
      </section>

      {region && <Catalog region={region} featured />}

      <section className="craft" id="embroidery">
        <div className="fabric">
          <img
            loading="lazy"
            src="/images/stitches.jpg"
            alt="Machine embroidering the ivory sunrise emblem on blue fabric"
          />
        </div>
        <div className="feature-copy">
          <h2>
            Your logo,
            <br />
            stitched in.
          </h2>
          <p>
            Upload your artwork to preview it on the garment. Tell us which
            colours to use and how you’d like the lettering finished.
          </p>
          <Link className="underlink" to="/store">
            Choose a garment <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="sizing">
        <div className="fabric">
          <img
            loading="lazy"
            src="/images/sizes.jpg"
            alt="Folded polos with woven size labels"
          />
        </div>
        <div className="feature-copy">
          <h2>
            Every size.
            <br />
            One order.
          </h2>
          <p>
            Pick one size or mix sizes from XS to 3XL. Enter a quantity for each
            and see the total before adding to your cart.
          </p>
          <Link className="underlink" to="/faq">
            Read the ordering guide <ArrowRight />
          </Link>
        </div>
      </section>
    </div>
  )
}
