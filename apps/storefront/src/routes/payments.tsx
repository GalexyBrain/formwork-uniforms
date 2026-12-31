import { createFileRoute } from "@tanstack/react-router"
import Payments from "@/pages/payments"

export const Route = createFileRoute("/payments")({
  component: Payments,
})
