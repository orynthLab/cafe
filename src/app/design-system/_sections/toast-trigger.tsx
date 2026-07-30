"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ToastTrigger() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast("Reservation confirmed", {
          description: "Table for two at 7:30 PM.",
        })
      }
    >
      Show toast
    </Button>
  );
}
