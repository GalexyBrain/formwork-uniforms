import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { DetailWidgetProps, HttpTypes } from "@medusajs/framework/types"
import { Container } from "@medusajs/ui"
import { WorkSheet } from "../lib/work-sheet"

const Embroidery = ({ data }: DetailWidgetProps<HttpTypes.AdminOrder>) => (
  <Container>
    <WorkSheet id={data.id} showProgress />
  </Container>
)
export const config = defineWidgetConfig({ zone: "order.details.before" })
export default Embroidery
