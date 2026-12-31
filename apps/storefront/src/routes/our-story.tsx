import { createFileRoute } from "@tanstack/react-router"
import OurStory from "@/pages/our-story"

export const Route = createFileRoute("/our-story")({
  component: OurStory,
})
