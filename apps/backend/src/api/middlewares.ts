import {
  validateAndTransformBody,
  configureStoreSearch,
  defineMiddlewares,
} from "@medusajs/framework/http"
import { indiaCart, indiaRegions, indiaCheckout } from "./india"
import { z } from "@medusajs/framework/zod"
import path from "path"
import fs from "fs"

console.log("[MIDDLEWARES] Loading middlewares.ts file")

const uploadsDir = "/tmp/medusa-uploads"
console.log("[MIDDLEWARES] Uploads directory:", uploadsDir)

export default defineMiddlewares({
  routes: [
    { method: ["GET"], matcher: "/store/regions", middlewares: [indiaRegions] },
    {
      method: ["GET"],
      matcher: "/store/regions/:id",
      middlewares: [indiaRegions],
    },
    { method: ["POST"], matcher: "/store/carts", middlewares: [indiaCart] },
    { method: ["POST"], matcher: "/store/carts/:id", middlewares: [indiaCart] },
    {
      method: ["POST"],
      matcher: "/store/carts/:id/complete",
      middlewares: [indiaCheckout],
    },
    {
      method: ["POST"],
      matcher: "/admin/orders/:id/production",
      middlewares: [
        validateAndTransformBody(
          z.object({ expected: z.string().min(1) }).strict()
        ),
      ],
    },
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        // The product index declares filterable `status` and
        // `sales_channel_ids`, so the route narrows it to published products
        // in the key's sales channels.
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      matcher: "/uploads*",
      middlewares: [
        (req, res, next) => {
          const originalUrl = req.originalUrl || req.url
          console.log("[UPLOADS] Request:", req.method, originalUrl)

          // Extract filename from URL and remove trailing slash
          let filePath = originalUrl.replace(/^\/uploads\/?/, "")
          if (filePath.endsWith("/")) {
            filePath = filePath.slice(0, -1)
          }

          // Decode URL encoding
          filePath = decodeURIComponent(filePath)

          console.log("[UPLOADS] Decoded file path:", filePath)

          const fullPath = path.join(uploadsDir, filePath)

          // Check if file exists
          fs.stat(fullPath, (err, stats) => {
            if (err) {
              console.log("[UPLOADS] File not found:", fullPath)
              res.status(404).send("File not found")
              return
            }

            if (!stats.isFile()) {
              console.log("[UPLOADS] Not a file:", fullPath)
              res.status(404).send("Not a file")
              return
            }

            console.log("[UPLOADS] Serving file! Size:", stats.size, "bytes")

            // Send the file
            res.sendFile(fullPath, (err) => {
              if (err) {
                console.log("[UPLOADS] Error sending file:", err.message)
                if (!res.headersSent) {
                  res.status(500).send("Error serving file")
                }
              }
            })
          })
        },
      ],
    },
  ],
})
