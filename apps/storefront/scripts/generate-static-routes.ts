#!/usr/bin/env tsx
import type { HttpTypes } from "@medusajs/types"
import "dotenv/config"
import { writeFileSync, readdirSync, readFileSync, statSync } from "fs"
import { join } from "path"

export interface StaticRoute {
  path: string
  priority: "high" | "medium" | "low"
  lastModified?: string
}

interface RouteGenerationOptions {
  outputFile?: string
}

interface DiscoveredRoute {
  path: string
  priority: "high" | "medium" | "low"
}

// Configuration
const MEDUSA_BACKEND_URL =
  process.env.VITE_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PUBLISHABLE_KEY = process.env.VITE_MEDUSA_PUBLISHABLE_KEY || ""

// Priority mapping for different route types
const ROUTE_PRIORITIES = {
  high: ["/", "/health"],
  medium: ["/store", "/login", "/cart", "/checkout", "/account"],
  low: [],
} as const

const EXCLUDED_ROUTES: string[] = [
  "/health",
  "/search",
  "/checkout",
  "/account",
  "/login",
  "/register",
  "/cart",
  "/order",
]

/**
 * Fetch products from Medusa backend
 */
async function fetchProducts(): Promise<HttpTypes.StoreProduct[]> {
  const queryParams = new URLSearchParams({
    limit: "1000",
    fields: "handle,updated_at,metadata",
  })
  const response = await fetch(
    `${MEDUSA_BACKEND_URL}/store/products?${queryParams.toString()}`,
    {
      headers: { "x-publishable-api-key": PUBLISHABLE_KEY },
    }
  )
  const data = await response.json()
  return data.products || []
}

/**
 * Determine route priority based on path
 */
function getRoutePriority(path: string): "high" | "medium" | "low" {
  if (
    ROUTE_PRIORITIES.high.some(
      (route) => path === route || path.startsWith(route + "/")
    )
  ) {
    return "high"
  }
  if (
    ROUTE_PRIORITIES.medium.some(
      (route) => path === route || path.startsWith(route + "/")
    )
  ) {
    return "medium"
  }
  return "low"
}

/**
 * Check if a route should be excluded from static generation
 */
function isExcludedRoute(path: string): boolean {
  return EXCLUDED_ROUTES.some((excludedRoute) => {
    // Check for exact match or if the path starts with the excluded route
    return path === excludedRoute || path.startsWith(excludedRoute + "/")
  })
}

/**
 * Recursively discover routes from the filesystem
 */
function discoverRoutesFromFilesystem(): DiscoveredRoute[] {
  const routes: DiscoveredRoute[] = []
  const routesDir = join(process.cwd(), "src", "routes")

  try {
    if (!statSync(routesDir).isDirectory()) {
      throw new Error("Routes directory not found")
    }

    const routeFiles = readdirSync(routesDir, { recursive: true })

    for (const file of routeFiles) {
      if (typeof file === "string" && file.endsWith(".tsx")) {
        const filePath = join(routesDir, file)
        const content = readFileSync(filePath, "utf8")

        // Extract route paths from createFileRoute calls
        const routeMatches = content.match(
          /createFileRoute\(["']([^"']+)["']\)/g
        )

        if (routeMatches) {
          for (const match of routeMatches) {
            const routeMatch = match.match(
              /createFileRoute\(["']([^"']+)["']\)/
            )
            if (routeMatch) {
              const routePath = routeMatch[1]

              const actualPath = routePath.replace(/\/$/, "") || "/"
              // Skip invalid paths
              if (
                actualPath.includes("$") ||
                actualPath === "" ||
                isExcludedRoute(actualPath)
              ) {
                continue
              }

              const priority = getRoutePriority(actualPath)

              routes.push({
                path: actualPath,
                priority,
              })
            }
          }
        }
      }
    }

    // Remove duplicates and sort
    const uniqueRoutes = routes.filter(
      (route, index, self) =>
        index === self.findIndex((r) => r.path === route.path)
    )

    console.log(`Discovered ${uniqueRoutes.length} routes from filesystem`)
    return uniqueRoutes
  } catch (error) {
    console.warn("Could not discover routes from filesystem.")
    return []
  }
}

async function generateStaticRoutes(
  options: RouteGenerationOptions = {}
): Promise<StaticRoute[]> {
  const { outputFile = "static-routes.json" } = options

  console.log("Starting static route generation...")

  try {
    const products = await fetchProducts()
    const staticRoutes = discoverRoutesFromFilesystem()
    const allRoutes: StaticRoute[] = []

    for (const route of staticRoutes) {
      allRoutes.push({
        path: route.path,
        priority: route.priority,
        lastModified: new Date().toISOString(),
      })
    }

    for (const product of products) {
      if (!product.handle || !product.metadata?.uniform) continue
      allRoutes.push({
        path: "/products/" + product.handle,
        priority: "medium",
        lastModified: product.updated_at || new Date().toISOString(),
      })
    }

    // Sort routes by priority and path
    allRoutes.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority]
      if (priorityDiff !== 0) return priorityDiff
      return a.path.localeCompare(b.path)
    })

    // Write routes to file
    const outputPath = join(process.cwd(), outputFile)
    writeFileSync(outputPath, JSON.stringify(allRoutes, null, 2))

    console.log("Generated", allRoutes.length, "static routes")
    console.log(`Routes saved to: ${outputPath}`)

    return allRoutes
  } catch (error) {
    console.error("Failed to generate static routes:", error)
    throw error
  }
}

// Parse command line arguments
const args = process.argv.slice(2)
const options: RouteGenerationOptions = {}

for (let i = 0; i < args.length; i += 2) {
  const key = args[i]
  const value = args[i + 1]

  switch (key) {
    case "--output":
      options.outputFile = value
      break
  }
}

// Execute the script
generateStaticRoutes(options)
  .then(() => {
    console.log("Static route generation completed successfully!")
    process.exit(0)
  })
  .catch((error) => {
    console.error("Static route generation failed:", error)
    process.exit(1)
  })
