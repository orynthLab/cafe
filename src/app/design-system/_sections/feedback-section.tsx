import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Notification } from "@/components/feedback/notification";
import {
  BADGE_VARIANTS,
  ALERT_VARIANTS,
} from "@/components/design-system/component-variants-data";
import { ChipDemo } from "./chip-demo";
import { ToastTrigger } from "./toast-trigger";

export function FeedbackSection() {
  return (
    <ShowcaseSection
      id="feedback"
      title="Feedback"
      description="Badges, alerts, toasts, notifications, and chips."
    >
      <ComponentDemo
        name="Badge"
        props={[
          {
            name: "variant",
            type: BADGE_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
        ]}
      >
        {BADGE_VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </ComponentDemo>

      <ComponentDemo
        name="Alert"
        props={[
          {
            name: "variant",
            type: ALERT_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
        ]}
      >
        <div className="flex w-full flex-col gap-3">
          {ALERT_VARIANTS.map((variant) => (
            <Alert key={variant} variant={variant}>
              <AlertTitle className="capitalize">{variant}</AlertTitle>
              <AlertDescription>This is a {variant} alert.</AlertDescription>
            </Alert>
          ))}
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="Toast"
        description="Toasts are transient — click to trigger one."
      >
        <ToastTrigger />
      </ComponentDemo>

      <ComponentDemo name="Notification">
        <Notification
          title="New reservation"
          message="Table for 4 at 8:00 PM tonight."
          timestamp="2m ago"
        />
      </ComponentDemo>

      <ComponentDemo name="Chip" description="Selectable and removable.">
        <ChipDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
