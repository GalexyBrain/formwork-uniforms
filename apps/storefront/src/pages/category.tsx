import { ProductSearch } from "@/components/search/product-search"
import { HttpTypes } from "@medusajs/types"
import { useLoaderData } from "@tanstack/react-router"
import { useMemo } from "react"

const Category = () => {
  const loaderData = useLoaderData({
    from: "/categories/$handle",
  })
  const { category, region } = loaderData || {}

  const pinnedCategories = useMemo(() => {
    const names = [
      category?.name,
      ...(category?.category_children?.map(
        (child: HttpTypes.StoreProductCategory) => child.name
      ) ?? []),
    ]

    return names
      .map((name) => name?.trim())
      .filter((name): name is string => Boolean(name))
  }, [category])

  return (
    <div className="content-container pt-32 pb-12">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-semibold text-neutral-900 tracking-tight">
          {category?.name || "Category"}
        </h1>
      </div>

      <ProductSearch
        currencyCode={region?.currency_code ?? "inr"}
        pinnedFilters={{ category: pinnedCategories }}
      />
    </div>
  )
}

export default Category
