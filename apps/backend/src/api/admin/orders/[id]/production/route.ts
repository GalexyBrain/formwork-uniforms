import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { updateOrderWorkflow } from "@medusajs/medusa/core-flows"
import { history, stage, nextStage } from "../../../../../lib/production"

export async function POST(
  req: AuthenticatedMedusaRequest<{ expected: string }>,
  res: MedusaResponse,
) {
  const { id } = req.params
  const actor = req.auth_context.actor_id
  const event = await req.scope
    .resolve(Modules.LOCKING)
    .execute("production:" + id, async () => {
      const order = await req.scope
        .resolve(Modules.ORDER)
        .retrieveOrder(id, { select: ["id", "status", "metadata"] })
      const current = stage(order)
      const next = nextStage(current)
      if (!next || current !== req.validatedBody.expected) {
        throw new MedusaError(
          MedusaError.Types.CONFLICT,
          "This order has changed. Review its latest stage before continuing.",
        )
      }
      const entry = { stage: next, at: new Date().toISOString(), by: actor }
      await updateOrderWorkflow(req.scope).run({
        input: {
          id,
          user_id: actor,
          metadata: { production: [...history(order), entry] },
        },
      })
      return entry
    })
  res.json({ event })
}
