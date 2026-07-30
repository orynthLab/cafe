import type { Metadata } from "next";
import { SidebarNav } from "@/components/design-system/sidebar-nav";
import { DESIGN_SYSTEM_SECTIONS } from "@/components/design-system/sections-data";
import { DesignTokensSection } from "./_sections/design-tokens-section";
import { ButtonsSection } from "./_sections/buttons-section";
import { FormsSection } from "./_sections/forms-section";
import { CardsSection } from "./_sections/cards-section";
import { FeedbackSection } from "./_sections/feedback-section";
import { NavigationSection } from "./_sections/navigation-section";
import { DialogsSection } from "./_sections/dialogs-section";
import { LoadingSection } from "./_sections/loading-section";
import { AnimationSection } from "./_sections/animation-section";
import { ThreeDShowcaseSection } from "./_sections/three-d-showcase-section";
import { DeveloperPanelSection } from "./_sections/developer-panel-section";

export const metadata: Metadata = {
  title: "Design System — Goswami Cafe",
  description:
    "Internal living documentation for every reusable component in the Goswami Cafe design system.",
};

export default function DesignSystemPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:px-8">
      <main className="min-w-0 flex-1">
        <header className="mb-12">
          <h1 className="font-display text-4xl font-bold">Design System</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            The internal, living documentation for every reusable component
            built for Goswami Cafe. Not part of the customer-facing site.
          </p>
        </header>

        <DesignTokensSection />
        <ButtonsSection />
        <FormsSection />
        <CardsSection />
        <FeedbackSection />
        <NavigationSection />
        <DialogsSection />
        <LoadingSection />
        <AnimationSection />
        <ThreeDShowcaseSection />
        <DeveloperPanelSection />
      </main>

      <SidebarNav sections={DESIGN_SYSTEM_SECTIONS} />
    </div>
  );
}
