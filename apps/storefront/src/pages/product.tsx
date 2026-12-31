import { Link, useLoaderData, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { createCart } from "@/lib/data/cart"
import { getStoredCart } from "@/lib/utils/cart"
import { sdk } from "@/lib/utils/sdk"
import { queryKeys } from "@/lib/utils/query-keys"
import { formatPrice } from "@/lib/utils/price"
import { useSizes } from "@/lib/hooks/use-sizes"
import { SizePicker } from "@/components/size-picker"
import { swatches, type Uniform } from "@/lib/utils/uniform"
import { ArrowUpTray, ArrowLeft } from "@medusajs/icons"

export default function Product() {
  const data = useLoaderData({ from: "/products/$handle" })
  return <Designer key={data.product.id} />
}

function Designer() {
  const { product, region } = useLoaderData({
    from: "/products/$handle",
  })
  const u = product.metadata!.uniform as Uniform
  const [color, setColor] = useState(u.colors[0])
  const [logo, setLogo] = useState("")
  const [notes, setNotes] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [fileName, setFileName] = useState("")
  const [uploadError, setUploadError] = useState("")
  const client = useQueryClient()
  const navigate = useNavigate()
  const order = [
    "XXS",
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "2XL",
    "3XL",
    "4XL",
    "5XL",
  ]
  const variants = [...(product.variants ?? [])].sort(
    (a, b) => order.indexOf(a.title!) - order.indexOf(b.title!)
  )
  const sizes = useSizes(variants)
  const { units, total, items, invalid, chosen } = sizes
  const price =
    chosen.length === 1 ? chosen[0].calculated_price?.calculated_amount : null
  const prices = Array.from(
    new Set<number>(
      variants.flatMap((v) => v.calculated_price?.calculated_amount ?? [])
    )
  )
  const displayPrice = price ?? (prices.length ? Math.min(...prices) : null)
  const money = (amount: number) =>
    formatPrice({ amount, currency_code: region.currency_code })
  async function upload(file: File) {
    setUploadError("")
    setError("")
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 512000
    ) {
      setUploadError("Choose a PNG, JPG or WebP up to 500 KB.")
      return
    }
    setBusy(true)
    try {
      const src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = reject
        reader.onload = () => resolve(String(reader.result))
        reader.readAsDataURL(file)
      })
      const img = new Image()
      img.src = src
      await img.decode()
      setLogo(src)
      setFileName(file.name)
    } catch {
      setUploadError("This image could not be read. Try another file.")
    } finally {
      setBusy(false)
    }
  }
  async function add() {
    if (!units || invalid || busy || uploadError) return
    setBusy(true)
    setError("")
    try {
      const id =
        getStoredCart() || (await createCart({ region_id: region.id })).id
      await sdk.client.fetch("/store/carts/" + id + "/uniforms", {
        method: "POST",
        body: {
          product_id: product.id,
          color,
          logo,
          notes,
          items,
        },
      })
      await client.invalidateQueries({ predicate: queryKeys.cart.predicate })
      await navigate({ to: "/cart" })
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to add this order. Please try again."
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="product-page">
      <form
        className="design"
        onSubmit={(e) => {
          e.preventDefault()
          void add()
        }}
      >
        <div id="placement" className="mockup">
          <img
            src={product.thumbnail ?? undefined}
            alt={product.title}
            className="w-full h-full object-contain"
          />
          <label
            htmlFor="art"
            aria-label="Upload logo here"
            className="absolute z-10 grid place-items-center cursor-pointer"
            style={{
              left: u.x + "%",
              top: u.y + "%",
              width: u.width + "%",
              aspectRatio: "1",
              transform: "translate(-50%,-50%)",
              borderRadius: u.shape === "circle" ? "50%" : 0,
              outline: logo ? "none" : "2px dashed white",
              background: logo ? "transparent" : "#10275088",
            }}
          >
            {logo ? (
              <img
                className="artwork absolute object-contain drop-shadow-sm"
                style={{
                  width: u.shape === "circle" ? "70%" : "100%",
                  height: u.shape === "circle" ? "70%" : "100%",
                }}
                alt="Logo preview"
                src={logo}
              />
            ) : (
              <span className="text-white text-xl">+</span>
            )}
          </label>
          <small className="preview-caption">
            {logo ? "Logo preview" : "Tap + to preview your logo"} ·{" "}
            {u.colors[0]} shown
          </small>
        </div>
        <div className="options min-w-0">
          <Link className="back-link" to="/store">
            <ArrowLeft /> All uniforms
          </Link>
          <h1>{product.title}</h1>
          <p>
            {displayPrice != null && (
              <>
                {prices.length > 1 && price == null ? "From " : ""}
                {money(displayPrice)} per piece
              </>
            )}{" "}
            {product.material && (
              <>
                {displayPrice != null && " · "}
                {product.material}
              </>
            )}
          </p>
          <fieldset id="sizes" tabIndex={-1} disabled={busy}>
            <legend>Choose one or more sizes</legend>
            <SizePicker order={sizes} money={money} />
          </fieldset>
          <fieldset disabled={busy}>
            <legend>Choose a colour</legend>
            <div className="flex gap-2 flex-wrap">
              {u.colors.map((c) => (
                <button
                  type="button"
                  key={c}
                  className="choice"
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                >
                  {swatches[c] && (
                    <i
                      className="inline-block rounded-full border border-neutral-300 w-3 h-3 mr-2"
                      style={{ background: swatches[c] }}
                    />
                  )}
                  {c}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm">
              For a custom colour, choose the closest match and describe your
              request in the notes.
            </p>
          </fieldset>
          <fieldset disabled={busy}>
            <legend>
              Embroidery <span>Optional</span>
            </legend>
            <label className="upload-logo" htmlFor="art">
              <ArrowUpTray />
              {logo ? "Replace logo" : "Upload logo"}
            </label>
            <input
              id="art"
              type="file"
              className="sr-only"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void upload(file)
                e.target.value = ""
              }}
            />
            {logo && (
              <a className="ml-4 underline text-sm" href="#placement">
                Preview
              </a>
            )}
            {logo && (
              <button
                type="button"
                className="ml-4 text-sm"
                onClick={() => {
                  setLogo("")
                  setFileName("")
                  setUploadError("")
                }}
              >
                Remove
              </button>
            )}
            {uploadError && (
              <div
                id="upload-issue"
                role="alert"
                className="text-sm text-red-700"
              >
                {uploadError}{" "}
                <button
                  className="underline"
                  type="button"
                  onClick={() => setUploadError("")}
                >
                  {logo ? "Keep previous logo" : "Continue without logo"}
                </button>
              </div>
            )}
            <p className="text-sm mt-2 wrap-anywhere" role="status">
              {fileName || "PNG, JPG or WebP up to 500 KB."}{" "}
              {units > 1 && "The same logo applies to every piece."}
            </p>
            <details className="order-notes">
              <summary>
                Embroidery & colour notes{notes.trim() ? " · added" : ""}
              </summary>
              <label>
                <span className="sr-only">Embroidery notes</span>
                <textarea
                  rows={2}
                  className="mt-2"
                  maxLength={1000}
                  placeholder="Thread colour, lettering or a custom garment colour"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </details>
          </fieldset>
          {error && (
            <p role="alert" className="text-red-700 mb-3">
              {error}
            </p>
          )}
          <div className="purchase-bar">
            <div aria-live="polite">
              <strong>
                {uploadError
                  ? "Check artwork"
                  : invalid
                    ? "Check quantities"
                    : units
                      ? units.toLocaleString("en-IN") +
                        (units === 1 ? " piece" : " pieces") +
                        (chosen.length > 1
                          ? " · " + chosen.length + " sizes"
                          : " · " + chosen[0].title)
                      : sizes.available
                        ? "Single & bulk orders"
                        : "Out of stock"}
              </strong>
              {units > 0 && <span>{money(total)}</span>}
            </div>
            {!units || invalid || uploadError ? (
              <button
                type="button"
                disabled={busy || !sizes.available}
                className="primary"
                onClick={() => {
                  const target = document.querySelector<HTMLElement>(
                    uploadError
                      ? "#upload-issue button"
                      : invalid
                        ? ".piece-counter input[aria-invalid=true]"
                        : "#sizes"
                  )
                  target?.focus({ preventScroll: true })
                  target?.scrollIntoView({ block: "center" })
                }}
              >
                {!sizes.available
                  ? "Unavailable"
                  : uploadError
                    ? "Review logo"
                    : invalid
                      ? "Fix quantity"
                      : "Choose sizes"}
              </button>
            ) : (
              <button type="submit" disabled={busy} className="primary">
                {busy ? "Please wait…" : "Add to cart"}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
