import { Minus, Plus } from "@medusajs/icons"
import { useState } from "react"
import {
  type useSizes,
  type Quantities,
  limit,
  issue,
} from "@/lib/hooks/use-sizes"

export function SizePicker({
  order,
  money,
}: {
  order: ReturnType<typeof useSizes>
  money: (n: number) => string
}) {
  const { variants, counts, setCounts, available } = order
  const [previous, remember] = useState<Quantities | null>(null)
  const hasEntries = Object.keys(counts).length > 0
  const variedPrices =
    new Set(
      variants.filter(limit).map((v) => v.calculated_price?.calculated_amount)
    ).size > 1
  function remove(id: string, keyboard = false) {
    remember(null)
    setCounts((old) => {
      const next = { ...old }
      delete next[id]
      return next
    })
    if (keyboard)
      requestAnimationFrame(() => document.getElementById("add-" + id)?.focus())
  }
  function change(id: string, value: string) {
    remember(null)
    setCounts((old) => ({ ...old, [id]: value }))
  }
  if (!available)
    return <p role="status">No sizes are available for this style right now.</p>
  return (
    <>
      <p className="size-hint">
        Tap a size to add it. For bulk orders, select multiple sizes and type
        your quantities.
      </p>
      <div className="size-list">
        {variants.map((v) => {
          const max = limit(v)
          const active = Object.hasOwn(counts, v.id) && max > 0
          const value = counts[v.id] ?? ""
          const quantity = Number(value)
          const error = issue(value, max)
          const id = "qty-" + v.id
          return (
            <div
              key={v.id}
              className="size-line"
              data-wide={value.length > 5 || (v.title?.length ?? 0) > 4}
              data-selected={active}
            >
              {active ? (
                <>
                  <div className="piece-counter">
                    <label htmlFor={id}>{v.title}</label>
                    <button
                      type="button"
                      aria-label={"Decrease " + v.title}
                      disabled={!!error}
                      onClick={(e) =>
                        quantity > 1
                          ? change(v.id, String(quantity - 1))
                          : remove(v.id, e.detail === 0)
                      }
                    >
                      <Minus />
                    </button>
                    <input
                      id={id}
                      type="text"
                      inputMode="numeric"
                      enterKeyHint="next"
                      autoComplete="off"
                      aria-label={"Quantity for " + v.title}
                      aria-invalid={!!error}
                      aria-describedby={error ? id + "-error" : undefined}
                      value={value}
                      placeholder="Qty"
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => change(v.id, e.target.value)}
                      onBlur={() => {
                        if (error) return
                        if (!quantity) remove(v.id)
                        else if (value !== String(quantity))
                          change(v.id, String(quantity))
                      }}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter") return
                        e.preventDefault()
                        if (error) return
                        if (!quantity) {
                          remove(v.id, true)
                          return
                        }
                        const inputs = Array.from(
                          e.currentTarget.form!.querySelectorAll<HTMLInputElement>(
                            ".piece-counter input"
                          )
                        )
                        const next = inputs[inputs.indexOf(e.currentTarget) + 1]
                        if (next) next.focus()
                        else e.currentTarget.blur()
                      }}
                    />
                    <button
                      type="button"
                      aria-label={"Increase " + v.title}
                      disabled={!!error || quantity >= max}
                      onClick={() => change(v.id, String(quantity + 1))}
                    >
                      <Plus />
                    </button>
                  </div>
                  {error ? (
                    <small id={id + "-error"} role="alert">
                      {error}
                    </small>
                  ) : (
                    variedPrices && (
                      <small>
                        {money(v.calculated_price!.calculated_amount!)} each
                      </small>
                    )
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className="size-pill"
                  disabled={!max}
                  id={"add-" + v.id}
                  aria-label={
                    (max ? "Add size " : "Unavailable size ") + v.title
                  }
                  onClick={(e) => {
                    change(v.id, "1")
                    if (e.detail === 0)
                      requestAnimationFrame(() =>
                        document.getElementById(id)?.focus()
                      )
                  }}
                >
                  {v.title}
                </button>
              )}
            </div>
          )
        })}
        {(hasEntries || previous) && (
          <button
            type="button"
            className="clear-sizes"
            onClick={() => {
              if (previous) {
                setCounts(previous)
                remember(null)
              } else {
                remember(counts)
                setCounts({})
              }
            }}
          >
            {previous ? "Undo clear" : "Clear quantities"}
          </button>
        )}
      </div>
    </>
  )
}
