import { ClientOnly, createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute("/account")({
  component: AccountLayout,
})

function AccountLayout() {
  return (
    <ClientOnly fallback={<div className="account-page">Loading account…</div>}>
      <Outlet />
    </ClientOnly>
  )
}
