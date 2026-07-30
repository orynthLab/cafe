"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { DesignSystemSection } from "./sections-data";

export interface SidebarNavProps {
  sections: DesignSystemSection[];
}

function useActiveSection(sections: DesignSystemSection[]) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  return activeId;
}

function NavLinks({
  sections,
  activeId,
  onNavigate,
}: {
  sections: DesignSystemSection[];
  activeId: string | undefined;
  onNavigate?: () => void;
}) {
  return (
    <>
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          onClick={onNavigate}
          aria-current={activeId === section.id ? "true" : undefined}
          className={cn(
            "rounded-md px-2 py-1.5 font-mono text-xs tracking-wide uppercase transition-colors",
            activeId === section.id
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {section.label}
        </a>
      ))}
    </>
  );
}

export function SidebarNav({ sections }: SidebarNavProps) {
  const activeId = useActiveSection(sections);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Design system sections"
        className="border-border sticky top-24 hidden max-h-[calc(100vh-6rem)] w-48 shrink-0 flex-col gap-1 overflow-y-auto border-l pl-4 lg:flex"
      >
        <NavLinks sections={sections} activeId={activeId} />
      </nav>

      <div className="sticky top-4 z-30 mb-4 order-first lg:order-none lg:hidden">
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerTrigger asChild>
            <Button variant="outline" size="sm">
              <Menu className="size-4" />
              Sections
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sections</DrawerTitle>
            </DrawerHeader>
            <nav
              className="flex flex-col gap-1 p-4"
              aria-label="Design system sections"
            >
              <NavLinks
                sections={sections}
                activeId={activeId}
                onNavigate={() => setDrawerOpen(false)}
              />
            </nav>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
