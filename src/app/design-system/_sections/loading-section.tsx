import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Spinner } from "@/components/ui/spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { LoadingScreenPreview } from "./loading-screen-preview";

export function LoadingSection() {
  return (
    <ShowcaseSection
      id="loading"
      title="Loading"
      description="Spinner, skeleton, progress, and the full-page loading screen."
    >
      <ComponentDemo name="Spinner">
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
      </ComponentDemo>

      <ComponentDemo name="Skeleton">
        <div className="flex w-48 flex-col gap-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </ComponentDemo>

      <ComponentDemo name="Progress">
        <div className="flex w-48 flex-col gap-3">
          <Progress value={25} />
          <Progress value={60} />
          <Progress value={90} />
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="LoadingScreen"
        description="A fixed full-page overlay — previewed for a few seconds."
      >
        <LoadingScreenPreview />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
