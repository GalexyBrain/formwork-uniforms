import { Embroidery } from "@/components/embroidery"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerFooter,
} from "@/components/ui/drawer"
import { Minus, Plus, ShoppingBag, Trash, XMark } from "@medusajs/icons"
import { Input } from "@/components/ui/input"
import { Loading } from "@/components/ui/loading"
import { Price } from "@/components/ui/price"
import { Thumbnail } from "@/components/ui/thumbnail"
import {
  useCart,
  useCartSaving,
  useDeleteLineItem,
  useUpdateLineItem,
  useApplyPromoCode,
  useRemovePromoCode,
} from "@/lib/hooks/use-cart"
import { sortCartItems } from "@/lib/utils/cart"
import { getPricePercentageDiff } from "@/lib/utils/price"
import { useCartDrawer } from "@/lib/hooks/use-cart-drawer"
import { HttpTypes } from "@medusajs/types"
import { Link } from "@tanstack/react-router"
import { clsx } from "clsx"
import { useToast } from "@/lib/hooks/use-toast"
import { useState } from "react"

type LineItemPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
  className?: string
}

export const LineItemPrice = ({
  item,
  currencyCode,
  className,
}: LineItemPriceProps) => {
  const { total, original_total } = item
  const originalPrice = original_total
  const currentPrice = total
  const hasReducedPrice =
    currentPrice && originalPrice && currentPrice < originalPrice

  return (
    <Price
      price={currentPrice || 0}
      currencyCode={currencyCode}
      originalPrice={
        hasReducedPrice
          ? {
              price: originalPrice || 0,
              percentage: getPricePercentageDiff(
                originalPrice || 0,
                currentPrice || 0
              ),
            }
          : undefined
      }
      className={className}
    />
  )
}

type CartDeleteItemProps = {
  item: HttpTypes.StoreCartLineItem
}

export const CartDeleteItem = ({ item }: CartDeleteItemProps) => {
  const saving = useCartSaving()
  const { showToast } = useToast()
  const deleteLineItemMutation = useDeleteLineItem()
  return (
    <Button
      aria-label={"Remove " + item.product_title + " " + item.variant_title}
      onClick={() =>
        deleteLineItemMutation.mutate(
          { line_id: item.id },
          {
            onError: () =>
              showToast("Could not remove the item. Please try again."),
          }
        )
      }
      disabled={saving}
      className="text-zinc-600 hover:text-zinc-500 transition-colors ml-2"
      variant="transparent"
      size="fit"
    >
      <Trash />
    </Button>
  )
}

type CartItemQuantitySelectorProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "default" | "compact"
  fields?: string
}

export const CartItemQuantitySelector = ({
  item,
  type = "default",
  fields,
}: CartItemQuantitySelectorProps) => {
  const updateLineItemMutation = useUpdateLineItem({ fields })
  const saving = useCartSaving()
  const { showToast } = useToast()
  const handleQuantityChange = (quantity: number) => {
    if (saving || quantity < 1 || quantity === item.quantity) return
    updateLineItemMutation.mutate(
      { line_id: item.id, quantity },
      {
        onError: () =>
          showToast(
            "Quantity wasn’t changed. Check availability and try again."
          ),
      }
    )
  }
  return (
    <div className="quantity-control">
      <Button
        aria-label={
          "Decrease quantity of " +
          item.product_title +
          " " +
          item.variant_title
        }
        disabled={saving || item.quantity <= 1}
        onClick={() => handleQuantityChange(item.quantity - 1)}
        className={clsx(
          type === "compact" &&
            "text-zinc-600 hover:text-zinc-500 transition-colors p-1 ml-2"
        )}
        variant="transparent"
        size="fit"
      >
        <Minus />
      </Button>
      <input
        key={String(item.quantity) + "-" + updateLineItemMutation.failureCount}
        type="number"
        min="1"
        aria-label={
          "Quantity for " + item.product_title + " " + item.variant_title
        }
        className="w-16 text-center border rounded py-1"
        defaultValue={item.quantity}
        disabled={saving}
        inputMode="numeric"
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
        }}
        onBlur={(e) => {
          const n = e.currentTarget.valueAsNumber
          if (!Number.isSafeInteger(n) || n < 1 || n > 2147483647) {
            e.currentTarget.value = String(item.quantity)
            showToast(
              "Use a whole number of 1 or more. Use the bin to remove a size."
            )
          } else if (n !== item.quantity) handleQuantityChange(n)
        }}
      />
      <Button
        aria-label={
          "Increase quantity of " +
          item.product_title +
          " " +
          item.variant_title
        }
        disabled={saving || item.quantity >= 2147483647}
        onClick={() => handleQuantityChange(item.quantity + 1)}
        className={clsx(
          type === "compact" &&
            "text-zinc-600 hover:text-zinc-500 transition-colors p-1 ml-2"
        )}
        variant="transparent"
        size="fit"
      >
        <Plus />
      </Button>
    </div>
  )
}

interface CartLineItemProps {
  item: HttpTypes.StoreCartLineItem
  cart: HttpTypes.StoreCart
  type?: "default" | "compact" | "display"
  fields?: string
  className?: string
}

const CompactCartLineItem = ({ item, cart, fields }: CartLineItemProps) => {
  return (
    <div className="flex items-start gap-x-4" data-testid="cart-item">
      <Thumbnail
        thumbnail={item.thumbnail}
        alt={item.product_title || item.title}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="text-base font-medium line-clamp-1 text-zinc-900">
              {item.product_title}
            </h4>
            <div className="text-sm text-zinc-600">
              <Embroidery metadata={item.metadata} />
              {item.variant_title &&
                item.variant_title !== "Default Variant" && (
                  <span>Size {item.variant_title}</span>
                )}
            </div>
          </div>
          <CartDeleteItem item={item} />
        </div>

        <div className="flex items-center justify-between mt-2">
          <CartItemQuantitySelector item={item} fields={fields} />
          <Price
            price={item.total || 0}
            currencyCode={cart.currency_code}
            textSize="small"
          />
        </div>
      </div>
    </div>
  )
}

const DisplayCartLineItem = ({ item, cart, className }: CartLineItemProps) => {
  return (
    <div
      className={clsx(
        "flex items-center gap-4 py-3 border-b border-zinc-300 last:border-b-0",
        className
      )}
    >
      <Thumbnail
        thumbnail={item.thumbnail}
        alt={item.product_title || item.title}
        className="w-16 h-16"
      />
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-zinc-900">
          {item.product_title}
        </p>
        <Embroidery metadata={item.metadata} />
        {item.variant_title && item.variant_title !== "Default Variant" && (
          <p className="text-sm text-zinc-600">Size {item.variant_title}</p>
        )}
        <p className="text-sm text-zinc-600">Quantity: {item.quantity}</p>
      </div>
      <div className="text-right">
        <Price
          price={item.total || 0}
          currencyCode={cart.currency_code}
          textWeight="plus"
        />
      </div>
    </div>
  )
}

export const CartLineItem = ({
  item,
  cart,
  type = "default",
  fields,
  className,
}: CartLineItemProps) => {
  if (type === "compact") {
    return (
      <CompactCartLineItem
        item={item}
        cart={cart}
        fields={fields}
        className={className}
      />
    )
  }

  if (type === "display") {
    return <DisplayCartLineItem item={item} cart={cart} className={className} />
  }

  return (
    <div className="order-line flex flex-wrap items-center gap-4 py-4">
      <div className="flex-shrink-0">
        <Thumbnail
          thumbnail={item.thumbnail}
          alt={item.product_title || item.title}
        />
      </div>

      <div className="flex-1 min-w-32 flex flex-col gap-y-1">
        <span className="text-zinc-900 text-base font-semibold">
          {item.product_title}
        </span>
        <Embroidery metadata={item.metadata} />
        {item.variant_title && item.variant_title !== "Default Variant" && (
          <span className="text-zinc-600 text-sm">
            Size {item.variant_title}
          </span>
        )}
      </div>

      <div className="flex w-full sm:w-auto justify-between items-center gap-4">
        <CartItemQuantitySelector item={item} fields={fields} />

        <div className="text-right">
          <LineItemPrice item={item} currencyCode={cart.currency_code} />
        </div>

        <CartDeleteItem item={item} />
      </div>
    </div>
  )
}

interface CartSummaryProps {
  cart: HttpTypes.StoreCart
}

export const CartSummary = ({ cart }: CartSummaryProps) => {
  if ("isOptimistic" in cart && cart.isOptimistic) {
    return <Loading />
  }
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-zinc-600">Subtotal</span>
          <Price
            price={cart.item_subtotal ?? cart.subtotal}
            currencyCode={cart.currency_code}
            className="text-zinc-600"
          />
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-zinc-600">Shipping</span>
          {cart.shipping_methods?.length ? (
            <Price
              price={cart.shipping_total}
              currencyCode={cart.currency_code}
              className="text-zinc-600"
            />
          ) : (
            <span>At checkout</span>
          )}
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-zinc-600">Discount</span>
          <Price
            price={cart.discount_total}
            currencyCode={cart.currency_code}
            type="discount"
            className="text-zinc-600"
          />
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-zinc-600">Tax</span>
          <Price
            price={cart.tax_total}
            currencyCode={cart.currency_code}
            className="text-zinc-600"
          />
        </div>
      </div>

      <hr className="bg-zinc-200" />

      <div className="flex justify-between text-sm">
        <span className="text-zinc-900">
          {cart.shipping_methods?.length ? "Total" : "Estimated total"}
        </span>
        <Price
          price={cart.total}
          currencyCode={cart.currency_code}
          className="text-zinc-900"
        />
      </div>
    </div>
  )
}

type CartPromoProps = {
  cart: HttpTypes.StoreCart
}

export const CartPromo = ({ cart }: CartPromoProps) => {
  const [showInput, setShowInput] = useState(false)
  const [promoCode, setPromoCode] = useState("")
  const applyPromoCodeMutation = useApplyPromoCode()
  const removePromoCodeMutation = useRemovePromoCode()

  const handleRemove = (code: string) => {
    removePromoCodeMutation.mutate({ code })
  }

  const handleApply = () => {
    if (!promoCode.trim() || applyPromoCodeMutation.isPending) return
    applyPromoCodeMutation.mutate(
      { code: promoCode.trim() },
      {
        onSuccess: () => {
          setShowInput(false)
          setPromoCode("")
        },
      }
    )
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {(applyPromoCodeMutation.error || removePromoCodeMutation.error) && (
        <p role="alert" className="text-red-700 text-sm">
          Couldn’t update the promo code. Check the code and try again.
        </p>
      )}
      {cart.promotions?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {cart.promotions.map((promotion) => (
            <Button
              key={promotion.code}
              aria-label={"Remove code " + promotion.code}
              disabled={removePromoCodeMutation.isPending}
              onClick={() => handleRemove(promotion.code || "")}
              variant="secondary"
              size="fit"
            >
              {promotion.code}
              <XMark className="ml-2 text-zinc-600 hover:text-zinc-500 cursor-pointer" />
            </Button>
          ))}
        </div>
      )}

      {!showInput && (
        <button
          onClick={() => setShowInput(true)}
          className="text-zinc-600 p-0 underline hover:text-zinc-500 text-left w-fit bg-transparent"
        >
          Add promo code
        </button>
      )}

      {showInput && (
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Enter code"
            aria-label="Promo code"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleApply()
            }}
            name="promoCode"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
          />
          <Button
            disabled={!promoCode.trim() || applyPromoCodeMutation.isPending}
            onClick={handleApply}
            variant="primary"
            size="fit"
          >
            Apply
          </Button>
          <Button
            onClick={() => {
              applyPromoCodeMutation.reset()
              setShowInput(false)
            }}
            variant="secondary"
            size="fit"
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  )
}

export const CartEmpty = () => {
  return (
    <div className="empty-order">
      <div className="split-media">
        <img
          src="/images/sizes.jpg"
          alt="A stack of folded polos in different sizes"
        />
      </div>
      <div className="split-copy">
        <h1>Your cart is empty</h1>
        <p>
          Choose a uniform, add your logo and select the sizes your team needs.
        </p>
        <Link className="primary" to="/store">
          Shop uniforms
        </Link>
      </div>
    </div>
  )
}

export const DEFAULT_CART_DROPDOWN_FIELDS =
  "id, *items, total, currency_code, item_subtotal"

export const CartDropdown = () => {
  const { isOpen, openCart, closeCart } = useCartDrawer()
  const { data: cart } = useCart({
    fields: DEFAULT_CART_DROPDOWN_FIELDS,
  })

  const sortedItems = sortCartItems(cart?.items || [])
  const itemCount =
    sortedItems?.reduce((total, item) => total + item.quantity, 0) || 0

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => (open ? openCart() : closeCart())}
    >
      <DrawerTrigger asChild>
        <button
          aria-label={
            itemCount
              ? `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
              : "Cart"
          }
          className="relative flex items-center justify-center text-neutral-700 hover:text-neutral-900 transition-colors"
        >
          <ShoppingBag className="w-5 h-5" />
          <span aria-live="polite" className="absolute -top-1 -right-1">
            {itemCount > 0 && (
              <span className="bg-neutral-900 text-white text-xs rounded-full min-w-4 px-1 h-4 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </span>
        </button>
      </DrawerTrigger>

      <DrawerContent className="bag flex flex-col">
        <DrawerHeader>
          <DrawerTitle>Your cart</DrawerTitle>
        </DrawerHeader>

        {/* Empty Cart */}
        {(!cart || itemCount === 0) && (
          <div className="flex flex-col items-center justify-center flex-1 p-6">
            <img
              className="w-full aspect-[2/1] object-cover mb-6"
              src="/images/sizes.jpg"
              alt=""
            />
            <span className="text-xl font-bold mb-4">Your cart is empty</span>
            <Link className="primary" to="/store" onClick={closeCart}>
              Shop uniforms
            </Link>
          </div>
        )}

        {/* Cart Items */}
        {cart && itemCount > 0 && (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {sortedItems?.map((item) => (
                <CartLineItem
                  key={item.id}
                  item={item}
                  cart={cart}
                  type="compact"
                  fields={DEFAULT_CART_DROPDOWN_FIELDS}
                />
              ))}
            </div>

            <DrawerFooter>
              <div className="flex items-center justify-between mb-4">
                <span className="text-base font-medium text-zinc-600">
                  Subtotal
                </span>
                <Price
                  price={cart.item_subtotal}
                  currencyCode={cart.currency_code}
                />
              </div>

              <Link className="primary w-full" to="/cart" onClick={closeCart}>
                Go to cart
              </Link>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}

// Default export for backwards compatibility
export default CartLineItem
