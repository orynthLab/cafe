import type { ReactNode } from "react";

export interface ShowcaseSectionProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}

export function ShowcaseSection({
  id,
  title,
  description,
  children,
}: ShowcaseSectionProps) {
  return (
    <section id={id} className="border-border scroll-mt-24 border-b py-12">
      <div className="mb-8">
        <h2 className="font-display text-foreground text-2xl font-semibold">
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            {description}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  );
}
