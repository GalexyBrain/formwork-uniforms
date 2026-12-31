export function Embroidery({
  metadata,
}: {
  metadata?: Record<string, unknown> | null
}) {
  const design = metadata?.embroidery as
    | { color: string; logo: string; notes: string }
    | undefined
  if (!design) return null
  return (
    <div className="text-sm wrap-anywhere text-neutral-700">
      {String(design.color ?? "")}
      {typeof design.logo === "string" &&
        design.logo.startsWith("data:image/") && (
          <img
            className="inline-block ml-2 object-contain w-10 h-10 bg-slate-200 rounded-sm"
            src={design.logo}
            alt="Embroidery logo"
          />
        )}
      <span className="block text-xs">
        {design.logo ? "Logo included" : "No logo"}
      </span>
      {design.notes && (
        <p className="whitespace-pre-wrap">Notes · {String(design.notes)}</p>
      )}
    </div>
  )
}
