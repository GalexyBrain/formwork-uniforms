import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { DetailWidgetProps, HttpTypes } from "@medusajs/framework/types"
import { Editor } from "../lib/uniform-editor"

const UniformWidget = (props: DetailWidgetProps<HttpTypes.AdminProduct>) => {
  return <Editor key={props.data.id} {...props} />
}
export const config = defineWidgetConfig({ zone: "product.details.before" })

export default UniformWidget
