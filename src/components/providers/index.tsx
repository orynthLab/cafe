import type { WithChildren } from "@/types";
import { ThemeProvider } from "./theme-provider";

export function Providers({ children }: WithChildren) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
