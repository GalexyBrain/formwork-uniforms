import { Button } from "@/components/ui/button"
import { CheckoutStep, CheckoutStepKey } from "@/lib/types/global"
import { clsx } from "clsx"

type CheckoutProgressProps = {
  steps: CheckoutStep[]
  currentStepIndex: number
  handleStepChange: (step: CheckoutStepKey) => void
  className?: string
}

const CheckoutProgress = ({
  steps,
  currentStepIndex,
  handleStepChange,
  className,
}: CheckoutProgressProps) => {
  return (
    <div className={clsx("checkout-progress", className)}>
      {steps.map((step, index) => (
        <div key={step.key} className="min-w-0">
          <Button
            aria-current={index === currentStepIndex ? "step" : undefined}
            onClick={() => handleStepChange(step.key)}
            variant={"transparent"}
            className={clsx(
              "p-0 hover:bg-transparent",
              index !== currentStepIndex && "text-zinc-600 hover:text-zinc-500",
              index === currentStepIndex && "text-zinc-900 hover:text-zinc-600"
            )}
            disabled={index > currentStepIndex}
          >
            {step.title}
          </Button>
        </div>
      ))}
    </div>
  )
}

export default CheckoutProgress
