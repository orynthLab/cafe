import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export function NavigationSection() {
  return (
    <ShowcaseSection
      id="navigation"
      title="Navigation"
      description="The real SiteHeader (desktop nav + mobile drawer) and SiteFooter, shown as exhibits — this page doesn't wear them as its own chrome."
    >
      <ComponentDemo
        name="Header"
        description="Resize the window or use the menu icon to see the mobile drawer."
      >
        <div className="border-border w-full overflow-hidden rounded-lg border">
          <SiteHeader />
        </div>
      </ComponentDemo>

      <ComponentDemo name="Footer">
        <div className="border-border w-full overflow-hidden rounded-lg border">
          <SiteFooter />
        </div>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
