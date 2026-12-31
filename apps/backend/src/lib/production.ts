export const stages = [
  "New",
  "Accepted",
  "In progress",
  "Ready",
  "Finished",
] as const
type Event = { stage: string; at: string; by?: string }
type RecordWithStage = {
  status?: string
  metadata?: Record<string, unknown> | null
}

export function history(order: RecordWithStage): Event[] {
  const entries = order.metadata?.production
  if (!Array.isArray(entries)) return []
  return entries.filter(
    (e) =>
      typeof e?.stage === "string" &&
      typeof e.at === "string" &&
      Number.isFinite(Date.parse(e.at)),
  )
}
export function stage(order: RecordWithStage) {
  if (order.status === "canceled") return "Canceled"
  if (order.status === "completed") return "Finished"
  const events = history(order)
  return events[events.length - 1]?.stage ?? "New"
}
export function nextStage(current: string) {
  const index = stages.findIndex((s) => s === current)
  return index < 0 ? undefined : stages[index + 1]
}
