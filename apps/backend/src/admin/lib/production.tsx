import { Badge, Button, Text, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "./client"
import type { HttpTypes } from "@medusajs/framework/types"
import { stage, nextStage } from "../../lib/production"

export function pieces(order: HttpTypes.AdminOrder) {
  return order.items?.reduce((n, i) => n + Number(i.quantity), 0) ?? 0
}
export function countLabel(count: number) {
  return count.toLocaleString("en-IN") + (count === 1 ? " piece" : " pieces")
}
export function Progress({ order }: { order: HttpTypes.AdminOrder }) {
  const client = useQueryClient()
  const prompt = usePrompt()
  const current = stage(order)
  const next = nextStage(current)
  const action =
    current === "New"
      ? "Accept order"
      : current === "Accepted"
        ? "Start work"
        : current === "In progress"
          ? "Mark ready"
          : "Finish production"
  const update = useMutation({
    mutationFn: async () => {
      try {
        return await sdk.client.fetch(
          "/admin/orders/" + order.id + "/production",
          { method: "POST", body: { expected: current } },
        )
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "status" in error &&
          error.status === 409
        )
          throw new Error(
            "The order changed. Check the latest stage and try again.",
          )
        throw error
      }
    },
    onSuccess: () =>
      toast.success("Order #" + order.display_id + " moved to " + next),
    onError: (e) => toast.error(e.message),
    onSettled: async () => {
      await client.invalidateQueries({
        predicate: (q) =>
          ["orders", "production"].includes(String(q.queryKey[0])),
      })
    },
  })
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Badge
        size="small"
        color={
          current === "New"
            ? "orange"
            : current === "Canceled"
              ? "red"
              : current === "Finished"
                ? "grey"
                : current === "Ready"
                  ? "green"
                  : "blue"
        }
      >
        {current}
      </Badge>
      {next && (
        <Button
          size="small"
          variant={current === "New" ? "primary" : "secondary"}
          isLoading={update.isPending}
          disabled={update.isPending}
          onClick={async () => {
            if (
              await prompt({
                title: action + " for #" + order.display_id + "?",
                description:
                  countLabel(pieces(order)) +
                  " will move from " +
                  current +
                  " to " +
                  next +
                  ". " +
                  (next === "Finished"
                    ? "This closes production only. Manage shipping and payment in Orders."
                    : "This change will be recorded in production history."),
                confirmText: action,
                cancelText: "Cancel",
                variant: "confirmation",
              })
            )
              update.mutate()
          }}
        >
          {action}
        </Button>
      )}
      {update.isError && (
        <Text size="small" className="text-ui-fg-error">
          {update.error.message}
        </Text>
      )}
    </div>
  )
}
