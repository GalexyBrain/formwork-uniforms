import type { HttpTypes } from "@medusajs/framework/types"
import {
  Button,
  Container,
  Input,
  Text,
  Label,
  toast,
  Heading,
  Badge,
} from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "./client"

type Settings = {
  group: string
  colors: string[]
  shape: string
  x: number
  y: number
  width: number
}
const defaults: Settings = {
  group: "Tops",
  colors: [],
  shape: "square",
  x: 39,
  y: 34,
  width: 12,
}

export function Editor({
  data,
  heading,
}: {
  data: HttpTypes.AdminProduct
  heading?: React.ReactNode
}) {
  const original = data.metadata?.uniform as Settings | undefined
  const saved =
    original ?? (data.metadata?.uniform_draft as Settings | undefined)
  const initial = {
    ...defaults,
    ...saved,
    colors: Array.isArray(saved?.colors) ? saved.colors : [],
  }
  const [settings, set] = useState(initial)
  const [colors, changeColors] = useState(initial.colors.join(", "))
  const [enabled, toggle] = useState(!!original)
  const [open, expand] = useState(false)
  const client = useQueryClient()
  const palette = colors
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .filter(
      (c, i, list) =>
        list.findIndex((v) => v.toLowerCase() === c.toLowerCase()) === i,
    )
  const draft = { ...settings, colors: palette }
  const dirty =
    enabled !== !!original ||
    (enabled && JSON.stringify(initial) !== JSON.stringify(draft))
  const problem = !data.thumbnail
    ? "Add a front-facing thumbnail in Media first."
    : !palette.length
      ? "Add at least one garment colour."
      : palette.some((c) => c.length > 80)
        ? "Keep each colour under 81 characters."
        : ""
  const save = useMutation({
    mutationFn: () =>
      sdk.admin.product.update(data.id, {
        metadata: {
          uniform: enabled ? draft : null,
          uniform_draft: enabled ? null : initial,
        },
      }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["products"] })
      if (!enabled) {
        set(initial)
        changeColors(initial.colors.join(", "))
      } else changeColors(palette.join(", "))
      toast.success(
        enabled ? "Uniform settings saved" : "Hidden from the uniform shop",
      )
    },
    onError: (e) => toast.error(e.message),
  })
  function reset() {
    set(initial)
    changeColors(initial.colors.join(", "))
    toggle(!!original)
    save.reset()
  }
  function place(x: number, y: number, width = settings.width) {
    const bound = (n: number, margin: number) =>
      Math.max(margin, Math.min(100 - margin, Math.round(n)))
    set({ ...settings, x: bound(x, width / 2), y: bound(y, width / 3), width })
  }
  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {heading ?? <Heading level="h2">Uniform shop & embroidery</Heading>}
          <div className="flex gap-2 items-center mt-1 flex-wrap">
            <Badge size="small" color={original ? "blue" : "grey"}>
              {original ? "Included" : "Hidden"}
            </Badge>
            {original && (
              <Text size="small" className="text-ui-fg-subtle">
                {initial.group} · {initial.colors.join(", ")} · {initial.shape}{" "}
                logo area
              </Text>
            )}
            {dirty && (
              <Text size="small" className="text-ui-fg-error">
                Unsaved changes
              </Text>
            )}
          </div>
        </div>
        <Button
          size="small"
          variant="secondary"
          aria-expanded={open}
          onClick={() => expand(!open)}
        >
          {open
            ? "Collapse"
            : original
              ? "Edit colours & placement"
              : "Set up uniform"}
        </Button>
      </div>
      {open && (
        <fieldset
          disabled={save.isPending}
          className="flex flex-col gap-4 min-w-0"
        >
          <Label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => toggle(e.target.checked)}
            />
            Include in uniform shop
          </Label>
          {!enabled && original && (
            <Text size="small">
              Saving will hide this garment from the uniform shop. Its saved
              colours and logo area will be kept.
            </Text>
          )}
          {enabled && (
            <>
              <Text size="small" className="text-ui-fg-subtle">
                Click or drag on the photo to place the logo. Use the sliders to
                fine-tune the area. Publish with one variant per size and a
                price in each selling region.
              </Text>
              <div className="flex gap-6 flex-wrap">
                <div
                  style={{
                    width: 244,
                    maxWidth: "100%",
                    alignSelf: "flex-start",
                    aspectRatio: "2/3",
                    position: "relative",
                    touchAction: "none",
                    cursor: "crosshair",
                  }}
                  className="bg-ui-bg-subtle"
                  aria-label="Logo placement preview"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    const b = e.currentTarget.getBoundingClientRect()
                    place(
                      ((e.clientX - b.left) * 100) / b.width,
                      ((e.clientY - b.top) * 100) / b.height,
                    )
                  }}
                  onPointerMove={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                    const b = e.currentTarget.getBoundingClientRect()
                    place(
                      ((e.clientX - b.left) * 100) / b.width,
                      ((e.clientY - b.top) * 100) / b.height,
                    )
                  }}
                >
                  {data.thumbnail && (
                    <img
                      draggable={false}
                      src={data.thumbnail}
                      alt={data.title}
                      className="h-full w-full object-contain"
                    />
                  )}
                  <div
                    className="absolute bg-ui-bg-interactive opacity-75 border-2 border-dashed border-ui-border-base"
                    style={{
                      top: settings.y + "%",
                      left: settings.x + "%",
                      width: settings.width + "%",
                      aspectRatio: "1",
                      transform: "translate(-50%,-50%)",
                      borderRadius: settings.shape === "circle" ? "50%" : 0,
                    }}
                  />
                </div>
                <div
                  className="flex flex-col gap-3 flex-1"
                  style={{ minWidth: 190 }}
                >
                  <Label>
                    Shop section{" "}
                    <select
                      className="bg-ui-bg-base"
                      value={settings.group}
                      onChange={(e) => {
                        const group = e.target.value
                        set({
                          ...settings,
                          group,
                          ...(!original &&
                          !saved &&
                          group === "Bottoms" &&
                          settings.x === 39 &&
                          settings.y === 34
                            ? { x: 42, y: 25, width: 9 }
                            : {}),
                        })
                      }}
                    >
                      <option>Tops</option>
                      <option>Bottoms</option>
                    </select>
                  </Label>
                  <Label>
                    Colours, separated by commas
                    <Input
                      value={colors}
                      onChange={(e) => changeColors(e.target.value)}
                      placeholder="Navy, White, Forest"
                    />
                  </Label>
                  <div className="flex flex-wrap gap-1">
                    {palette.map((c) => (
                      <Badge key={c} size="small">
                        {c}
                      </Badge>
                    ))}
                  </div>
                  <Text size="small" className="text-ui-fg-subtle">
                    List the colour in the photo first. The photo stays the same
                    when customers choose another color.
                  </Text>
                  <Label>
                    Logo area{" "}
                    <select
                      className="bg-ui-bg-base"
                      value={settings.shape}
                      onChange={(e) =>
                        set({ ...settings, shape: e.target.value })
                      }
                    >
                      <option value="square">Square</option>
                      <option value="circle">Circle</option>
                    </select>
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() =>
                        settings.group === "Bottoms"
                          ? place(42, 25, 9)
                          : place(39, 34, 12)
                      }
                    >
                      {settings.group === "Bottoms"
                        ? "Upper leg"
                        : "Right chest"}
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => place(100 - settings.x, settings.y)}
                    >
                      Mirror position
                    </Button>
                  </div>
                  {(["width", "x", "y"] as const).map((k) => (
                    <Label key={k}>
                      {
                        { width: "Area width", x: "Horizontal", y: "Vertical" }[
                          k
                        ]
                      }{" "}
                      · {Math.round(settings[k])}%
                      <input
                        className="block w-full"
                        type="range"
                        min={k === "width" ? 3 : 0}
                        max={k === "width" ? 60 : 100}
                        value={settings[k]}
                        onChange={(e) => {
                          const v = Number(e.target.value)
                          place(
                            k === "x" ? v : settings.x,
                            k === "y" ? v : settings.y,
                            k === "width" ? v : settings.width,
                          )
                        }}
                      />
                    </Label>
                  ))}
                </div>
              </div>
            </>
          )}
          {enabled && problem && (
            <Text size="small" className="text-ui-fg-error">
              {problem}
            </Text>
          )}
          {enabled && data.status !== "published" && (
            <Text size="small">This product is not published yet.</Text>
          )}
          {save.error && (
            <Text size="small" className="text-ui-fg-error">
              {save.error.message}
            </Text>
          )}
          <div className="flex gap-2 flex-wrap">
            <Button
              isLoading={save.isPending}
              disabled={!dirty || (enabled && !!problem) || save.isPending}
              onClick={() => save.mutate()}
            >
              Save uniform settings
            </Button>
            <Button
              variant="secondary"
              disabled={!dirty || save.isPending}
              onClick={reset}
            >
              Discard changes
            </Button>
          </div>
        </fieldset>
      )}
    </Container>
  )
}
