import { createFileRoute } from "@tanstack/react-router"
import { getStorePolicies } from "@/lib/data/store-policies"
import Returns from "@/pages/returns"

export const Route = createFileRoute("/returns")({
  loader: getStorePolicies,
  component: Returns,
})
